import type { CartLineItem } from './cart-context';
import { storeConfig } from './store-config';
import { products, toppings, sauces, categories, getProductsByCategory } from './menu';

export function calculateTotals(items: CartLineItem[]) {
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  const tax = Math.round(subtotal * storeConfig.taxRate * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { subtotal, tax, total };
}

export function cartToAgentString(items: CartLineItem[]): string {
  if (items.length === 0) return 'Cart is empty.';

  const lines = items.map((item) => {
    const parts: string[] = [];
    if (item.variant) parts.push(item.variant);
    if (item.toppings.length > 0) parts.push(`Toppings: ${item.toppings.join(', ')}`);
    if (item.sauces.length > 0) parts.push(`Sauces: ${item.sauces.join(', ')}`);
    const detail = parts.length > 0 ? ` (${parts.join(' | ')})` : '';
    return `${item.quantity}x ${item.productName}${detail} — $${item.lineTotal.toFixed(2)} [line_item_id: ${item.id}]`;
  });

  const totals = calculateTotals(items);
  lines.push(`Subtotal: $${totals.subtotal.toFixed(2)}`);
  lines.push(`Tax (${(storeConfig.taxRate * 100).toFixed(0)}%): $${totals.tax.toFixed(2)}`);
  lines.push(`Total: $${totals.total.toFixed(2)}`);

  return lines.join('\n');
}

export function menuToAgentString(): string {
  const cats = categories.map((cat) => {
    const prods = getProductsByCategory(cat.id);
    const header = `## ${cat.name}`;
    const items = prods.map((p) => {
      let line = `- ${p.name} — $${p.basePrice.toFixed(2)}`;
      if (p.variants) {
        const sizes = p.variants.map((v: { name: string; price: number }) => `${v.name} $${v.price.toFixed(2)}`).join(', ');
        line += ` (${sizes})`;
      }
      if (p.toppingsCustomizable) {
        const defToppings = p.defaultToppings.map((id: string) => toppings.find((t) => t.id === id)?.name).filter(Boolean);
        const defSauces = p.defaultSauces.map((id: string) => sauces.find((s) => s.id === id)?.name).filter(Boolean);
        if (defToppings.length) line += ` | Default toppings: ${defToppings.join(', ')}`;
        if (defSauces.length) line += ` | Default sauces: ${defSauces.join(', ')}`;
      }
      return line;
    });
    return [header, ...items].join('\n');
  });

  const toppingSection = `## Available Toppings\n${toppings.map((t) => `- ${t.name}${t.price > 0 ? ` (+$${t.price.toFixed(2)})` : ' (free)'}`).join('\n')}`;
  const sauceSection = `## Available Sauces\n${sauces.map((s) => `- ${s.name} (free)`).join('\n')}`;

  return [...cats, toppingSection, sauceSection].join('\n\n');
}

export function findProduct(name: string) {
  const lower = name.toLowerCase();
  return products.find(
    (p) => p.name.toLowerCase() === lower ||
      p.name.toLowerCase().includes(lower) ||
      lower.includes(p.name.toLowerCase())
  ) ?? null;
}

export function resolveToppingsCost(toppingNames: string[]): number {
  return toppingNames.reduce((sum, name) => {
    const t = toppings.find((tp) => tp.name.toLowerCase() === name.toLowerCase());
    return sum + (t?.price ?? 0);
  }, 0);
}

export function resolveVariantPrice(product: (typeof products)[number], variantName: string): number | null {
  if (!product.variants) return null;
  const v = product.variants.find((v: { name: string; price: number }) => v.name.toLowerCase() === variantName.toLowerCase());
  return v?.price ?? null;
}
