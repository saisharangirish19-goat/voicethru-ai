import { NextRequest, NextResponse } from 'next/server';
import { getOrderItems, upsertDraftOrder } from '@/lib/orders-db';
import {
  findProduct,
  resolveToppingsCost,
  resolveVariantPrice,
  cartToAgentString,
  calculateTotals,
} from '@/lib/cart-utils';
import type { CartLineItem } from '@/lib/cart-context';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    session_id,
    action,
    product_name,
    quantity,
    variant,
    toppings = [],
    sauces = [],
    line_item_id,
  } = body;

  if (!session_id) return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  if (!action) return NextResponse.json({ error: 'Missing action' }, { status: 400 });

  let items = await getOrderItems(session_id);

  if (action === 'add') {
    if (!product_name) return NextResponse.json({ error: 'Missing product_name' }, { status: 400 });

    const product = findProduct(product_name);
    if (!product) {
      return NextResponse.json({ error: `"${product_name}" is not on our menu.` }, { status: 404 });
    }

    const basePrice = variant
      ? (resolveVariantPrice(product, variant) ?? product.basePrice)
      : product.basePrice;
    const toppingsCost = resolveToppingsCost(toppings);
    const qty = Math.max(1, Number(quantity ?? 1));
    const lineTotal = Math.round((basePrice + toppingsCost) * qty * 100) / 100;

    const newItem: CartLineItem = {
      id: `phone-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId: product.id,
      productName: product.name,
      basePrice,
      variant: variant ?? null,
      toppings,
      sauces,
      toppingsCost,
      quantity: qty,
      lineTotal,
    };

    items = [...items, newItem];
  } else if (action === 'remove') {
    if (!line_item_id) {
      return NextResponse.json({ error: 'Missing line_item_id for remove' }, { status: 400 });
    }
    items = items.filter((i) => i.id !== line_item_id);
  } else if (action === 'update') {
    if (!line_item_id) {
      return NextResponse.json({ error: 'Missing line_item_id for update' }, { status: 400 });
    }
    items = items.map((i) => {
      if (i.id !== line_item_id) return i;
      const qty = quantity != null ? Math.max(1, Number(quantity)) : i.quantity;
      const newToppings = toppings.length > 0 ? toppings : i.toppings;
      const newSauces = sauces.length > 0 ? sauces : i.sauces;
      const newToppingsCost = toppings.length > 0 ? resolveToppingsCost(toppings) : i.toppingsCost;
      const lineTotal = Math.round((i.basePrice + newToppingsCost) * qty * 100) / 100;
      return { ...i, quantity: qty, toppings: newToppings, sauces: newSauces, toppingsCost: newToppingsCost, lineTotal };
    });
  } else {
    return NextResponse.json({ error: `Unknown action "${action}"` }, { status: 400 });
  }

  await upsertDraftOrder(session_id, items, 'phone');

  const totals = calculateTotals(items);
  return NextResponse.json({
    success: true,
    cart: cartToAgentString(items),
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    total: totals.total,
  });
}
