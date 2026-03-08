'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/language-context';
import { translateMenuItem } from '@/lib/i18n';

interface Variant {
  id: string;
  name: string;
  price: number;
}

interface ProductCardProps {
  name: string;
  image: string | null;
  price: number;
  highlighted?: boolean;
  productId?: string;
  variants?: Variant[] | null;
}

export function ProductCard({ name, image, price, highlighted, productId, variants }: ProductCardProps) {
  const { language } = useLanguage();
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    variants && variants.length > 0 ? variants[0] : null
  );

  const displayPrice = selectedVariant ? selectedVariant.price : price;

  return (
    <div
      data-product-id={productId}
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border bg-card transition-all duration-200 w-[calc(50%-6px)] sm:w-[calc(33.333%-8px)] lg:w-[calc(25%-9px)]',
        highlighted && 'product-highlight'
      )}
    >
      <div className="relative aspect-square bg-muted">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 200px"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-2xl font-bold text-muted-foreground">
            {name[0]}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 p-3">
        <span className="text-sm font-medium truncate">{translateMenuItem(name, language)}</span>
        <span className="shrink-0 text-sm font-semibold">${displayPrice.toFixed(2)}</span>
      </div>
      {variants && variants.length > 0 && (
        <div className="flex gap-1 px-3 pb-3">
          {variants.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelectedVariant(v)}
              className={cn(
                'flex-1 rounded-md border px-1 py-1 text-xs font-medium transition-colors cursor-pointer',
                selectedVariant?.id === v.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
              )}
            >
              {translateMenuItem(v.name, language)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
