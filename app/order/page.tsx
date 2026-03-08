'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import Image from 'next/image';
import { storeConfig } from '@/lib/store-config';
import { products } from '@/lib/menu';
import { CartProvider } from '@/lib/cart-context';
import { LanguageProvider, useLanguage } from '@/lib/language-context';
import { translateMenuItem } from '@/lib/i18n';
import { VoiceAgent } from '@/components/order/voice-agent';
import type { CustomizationData, VoiceAgentHandle } from '@/components/order/voice-agent';
import { ProductCard } from '@/components/order/product-card';
import { CartPanel } from '@/components/order/cart-panel';
import { MobileCartSheet } from '@/components/order/mobile-cart-sheet';
import { FlyingFood } from '@/components/order/flying-food';

type FlyingFoodState = { src: string; fromX: number; fromY: number; toX: number; toY: number };

export default function OrderPage() {
  return (
    <LanguageProvider>
      <CartProvider>
        <OrderContent />
      </CartProvider>
    </LanguageProvider>
  );
}

function OrderContent() {
  const { t, language, setLanguage } = useLanguage();
  const voiceAgentRef = useRef<VoiceAgentHandle>(null);
  const cartSidebarRef = useRef<HTMLElement>(null);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());
  const [orderId, setOrderId] = useState<string | null>(null);
  const [customization, setCustomization] = useState<CustomizationData | null>(null);
  const [flyingFood, setFlyingFood] = useState<FlyingFoodState | null>(null);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured && p.isActive),
    []
  );

  const displayProducts = useMemo(() => {
    if (highlightedIds.size > 0) {
      return products.filter((p) => highlightedIds.has(p.id));
    }
    return featuredProducts;
  }, [featuredProducts, highlightedIds]);

  const handleHighlight = useCallback((ids: string[]) => {
    setHighlightedIds(new Set(ids));
    setCustomization(null);
  }, []);

  // Auto-show sizes when a single product with variants is highlighted
  useEffect(() => {
    if (highlightedIds.size !== 1) return;
    const product = products.find((p) => highlightedIds.has(p.id));
    if (!product?.variants?.length) return;
    setCustomization({
      type: 'sizes',
      items: product.variants.map((v: { name: string; price: number }) => ({
        name: v.name,
        price: v.price,
        image: null,
      })),
    });
  }, [highlightedIds]);

  const handleShowCustomizations = useCallback((data: CustomizationData) => {
    setCustomization(data);
  }, []);

  const handleOrderPlaced = useCallback((id: string) => {
    setOrderId(id);
    setHighlightedIds(new Set());
    setCustomization(null);
  }, []);

  const handleItemAdded = useCallback((productId: string, productImage: string | null) => {
    if (!productImage) return;
    const cardEl = document.querySelector(`[data-product-id="${productId}"]`);
    const cartEl = cartSidebarRef.current;
    if (!cardEl || !cartEl) return;

    const cardRect = cardEl.getBoundingClientRect();
    const cartRect = cartEl.getBoundingClientRect();

    setFlyingFood({
      src: productImage,
      fromX: cardRect.left + cardRect.width / 2,
      fromY: cardRect.top + cardRect.height / 2,
      toX: cartRect.left + cartRect.width / 2,
      toY: cartRect.top + 80,
    });
  }, []);

  const customizationLabel =
    customization?.type === 'toppings'
      ? t('available_toppings')
      : customization?.type === 'sauces'
      ? t('available_sauces')
      : t('available_sizes');

  return (
    <div className="flex h-dvh flex-col">
      {/* Header */}
      <header className="shrink-0" style={{ backgroundColor: storeConfig.brand.headerBg }}>
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <Image
            src={storeConfig.logo}
            alt={storeConfig.name}
            width={36}
            height={36}
            className="shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold leading-tight" style={{ color: storeConfig.brand.headerText }}>{storeConfig.name}</h1>
            <p className="truncate text-xs" style={{ color: storeConfig.brand.headerSubtext }}>{storeConfig.description}</p>
          </div>
          <div className="shrink-0 flex items-center gap-1 rounded-full px-1.5 py-1 border border-white/25 bg-white/10 backdrop-blur-sm">
            {(['en', 'fr'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold transition-all duration-200 cursor-pointer uppercase"
                style={language === lang
                  ? { backgroundColor: 'white', color: storeConfig.brand.headerBg }
                  : { color: 'rgba(255,255,255,0.65)' }
                }
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="flex min-h-0 flex-1">
        {/* Left: Products + floating voice orb */}
        <div className="relative flex flex-1 flex-col min-h-0">

          {/* Product grid */}
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 pb-24 flex flex-col justify-center">
            <div className="flex flex-wrap justify-center gap-3 content-center">
              {displayProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  productId={p.id}
                  name={p.name}
                  image={p.image}
                  price={p.basePrice}
                  highlighted={highlightedIds.size === 1 && highlightedIds.has(p.id)}
                />
              ))}
            </div>

            {/* Customization grid — toppings, sauces, or sizes */}
            {customization && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 text-center">
                  {customizationLabel}
                </h3>
                <div className="flex flex-wrap justify-center gap-3">
                  {customization.items.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4 w-32 sm:w-36"
                    >
                      {customization.type !== 'sizes' ? (
                        <div className="relative h-20 w-20 rounded-full bg-muted overflow-hidden shrink-0">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-muted-foreground">
                              {item.name[0]}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                          <span className="text-lg font-bold text-muted-foreground">{item.name[0]}</span>
                        </div>
                      )}
                      <span className="text-sm font-medium text-center leading-tight">{translateMenuItem(item.name, language)}</span>
                      <span className="text-xs text-muted-foreground">
                        {customization.type === 'sizes'
                          ? `$${item.price.toFixed(2)}`
                          : item.price > 0 ? `+$${item.price.toFixed(2)}` : t('free')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Floating voice agent — scoped to product area */}
          <VoiceAgent
            ref={voiceAgentRef}
            onHighlightProducts={handleHighlight}
            onOrderPlaced={handleOrderPlaced}
            onShowCustomizations={handleShowCustomizations}
            onItemAdded={handleItemAdded}
          />
        </div>

        {/* Right: Cart (desktop) */}
        <aside ref={cartSidebarRef} className="hidden w-80 shrink-0 border-l bg-muted/10 lg:flex lg:flex-col p-4">
          <CartPanel />
        </aside>
      </div>

      {/* Mobile cart */}
      <MobileCartSheet />

      {/* Flying food animation */}
      {flyingFood && (
        <FlyingFood
          src={flyingFood.src}
          fromX={flyingFood.fromX}
          fromY={flyingFood.fromY}
          toX={flyingFood.toX}
          toY={flyingFood.toY}
          onDone={() => setFlyingFood(null)}
        />
      )}

      {/* Order confirmation overlay with confetti */}
      {orderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          {/* Confetti pieces */}
          <div className="confetti-container pointer-events-none">
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="confetti-piece"
                style={{
                  left: `${Math.random() * 100}%`,
                  backgroundColor: ['#FFBC0D', '#DA291C', '#27251F', '#FFF4CC', '#ff6b6b', '#48bb78', '#4299e1'][i % 7],
                  animationDelay: `${Math.random() * 0.5}s`,
                  animationDuration: `${1.5 + Math.random() * 1.5}s`,
                }}
              />
            ))}
          </div>
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-card p-8 text-center shadow-2xl order-confirm-card">
            <div className="order-confirm-check mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">{t('order_placed')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Order #{orderId}</p>
            <p className="mt-3 text-sm text-muted-foreground">{t('order_preparing')}</p>
            <button
              onClick={() => { voiceAgentRef.current?.endSession(); setOrderId(null); }}
              className="mt-6 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 cursor-pointer transition-colors"
            >
              {t('done')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
