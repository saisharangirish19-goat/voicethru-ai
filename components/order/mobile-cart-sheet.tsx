'use client';

import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { calculateTotals } from '@/lib/cart-utils';
import { useLanguage } from '@/lib/language-context';
import { CartPanel } from './cart-panel';
import { ShoppingCart } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

export function MobileCartSheet({ onPlaceOrder }: { onPlaceOrder?: () => void }) {
  const { items } = useCart();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const totals = calculateTotals(items);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button className="w-full shadow-lg" size="lg">
            <ShoppingCart className="mr-2 h-4 w-4" />
            {t('view_cart')} ({items.length}) — ${totals.total.toFixed(2)}
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader>
            <SheetTitle>{t('your_order')}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-1 py-4">
            <CartPanel
              onPlaceOrder={() => {
                onPlaceOrder?.();
                setOpen(false);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
