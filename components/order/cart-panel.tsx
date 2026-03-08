'use client';

import { useCart } from '@/lib/cart-context';
import { calculateTotals } from '@/lib/cart-utils';
import { useLanguage } from '@/lib/language-context';
import { translateMenuItem } from '@/lib/i18n';
import { ShoppingCart, Minus, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export function CartPanel({ onPlaceOrder }: { onPlaceOrder?: () => void }) {
  const { items, updateItemQuantity, removeItem } = useCart();
  const { t, language } = useLanguage();
  const totals = calculateTotals(items);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
        <ShoppingCart className="h-8 w-8" />
        <p className="text-sm">{t('cart_empty')}</p>
        <p className="text-xs">{t('cart_empty_hint')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <h2 className="px-1 text-sm font-semibold">{t('your_order')}</h2>
      <div className="mt-3 flex-1 space-y-3 overflow-y-auto">
        {items.map((item) => (
          <div key={item.id} className="cart-item-enter rounded-lg border bg-card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {translateMenuItem(item.productName, language)}
                  {item.variant && <span className="text-muted-foreground"> ({translateMenuItem(item.variant, language)})</span>}
                </p>
                {item.toppings.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {item.toppings.map((top) => translateMenuItem(top, language)).join(', ')}
                  </p>
                )}
                {item.sauces.length > 0 && (
                  <p className="text-xs text-muted-foreground truncate">
                    {item.sauces.map((s) => translateMenuItem(s, language)).join(', ')}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="shrink-0 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md border hover:bg-muted cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md border hover:bg-muted cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <span className="text-sm font-semibold">${item.lineTotal.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <Separator />
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('subtotal')}</span>
          <span>${totals.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('tax')}</span>
          <span>${totals.tax.toFixed(2)}</span>
        </div>
        <Separator />
        <div className="flex justify-between text-base font-semibold">
          <span>{t('total')}</span>
          <span>${totals.total.toFixed(2)}</span>
        </div>
        {onPlaceOrder && (
          <Button className="w-full mt-2" size="lg" onClick={onPlaceOrder}>
            {t('place_order')}
          </Button>
        )}
      </div>
    </div>
  );
}
