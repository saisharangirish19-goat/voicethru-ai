'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useConversation } from '@elevenlabs/react';
import { useCart } from '@/lib/cart-context';
import {
  calculateTotals,
  cartToAgentString,
  menuToAgentString,
  findProduct,
  resolveToppingsCost,
  resolveVariantPrice,
} from '@/lib/cart-utils';
import { products, toppings, sauces } from '@/lib/menu';
import { storeConfig } from '@/lib/store-config';
import { Mic, MicOff, Loader2, PhoneOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { upsertDraftOrder, confirmOrder, deleteOrder } from '@/lib/orders-db';

// Pre-computed once at module load — menu data never changes at runtime
const MENU_STRING = menuToAgentString();
import { useLanguage } from '@/lib/language-context';
import type { Language } from '@/lib/i18n';

type VoiceStatus = 'idle' | 'connecting' | 'connected';

export type CustomizationType = 'toppings' | 'sauces' | 'sizes';
export type CustomizationData = {
  type: CustomizationType;
  items: { name: string; price: number; image: string | null }[];
};

export interface VoiceAgentHandle {
  endSession: () => Promise<void>;
}

export const VoiceAgent = forwardRef<VoiceAgentHandle, {
  onHighlightProducts: (ids: string[]) => void;
  onOrderPlaced: (orderId: string) => void;
  onShowCustomizations: (data: CustomizationData) => void;
  onItemAdded?: (productId: string, productImage: string | null) => void;
}>(function VoiceAgent({ onHighlightProducts, onOrderPlaced, onShowCustomizations, onItemAdded }, ref) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const { setLanguage, t } = useLanguage();
  const { items, addItem, updateItemQuantity, updateItemDetails, removeItem, clearCart } = useCart();
  const hasCartItems = items.length > 0;

  const sessionIdRef = useRef<string | null>(null);
  const tokenRef = useRef<{ value: string; fetchedAt: number } | null>(null);
  const onItemAddedRef = useRef(onItemAdded);
  onItemAddedRef.current = onItemAdded;
  const TOKEN_MAX_AGE = 14 * 60 * 1000;

  const fetchToken = useCallback(async () => {
    const res = await fetch('/api/elevenlabs/signed-url');
    const { token, error } = await res.json();
    if (error) throw new Error(error);
    tokenRef.current = { value: token, fetchedAt: Date.now() };
    return token;
  }, []);

  const getToken = useCallback(async () => {
    const cached = tokenRef.current;
    if (cached && Date.now() - cached.fetchedAt < TOKEN_MAX_AGE) return cached.value;
    return fetchToken();
  }, [fetchToken]);

  useEffect(() => {
    fetchToken().catch(() => {});
  }, [fetchToken]);

  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Sync cart changes to Firestore in real time
  useEffect(() => {
    if (!sessionIdRef.current || items.length === 0) return;
    upsertDraftOrder(sessionIdRef.current, items).catch(console.error);
  }, [items]);

  const handleDisplayProducts = useCallback(
    (params: { product_ids: string[] }) => {
      console.log('[tool] display_products', params);
      const matched: string[] = [];
      const notFound: string[] = [];
      for (const id of params.product_ids) {
        const product = products.find((p) => p.id === id);
        if (product) matched.push(product.id);
        else notFound.push(id);
      }
      if (matched.length > 0) onHighlightProducts(matched);
      return JSON.stringify({ displayed: matched, not_found: notFound });
    },
    [onHighlightProducts]
  );

  const handleShowCustomizations = useCallback(
    (params: { type: 'toppings' | 'sauces' | 'sizes'; product_id?: string }) => {
      console.log('[tool] show_customizations', params);

      // If a product_id is provided, narrow the display to just that product
      if (params.product_id) {
        onHighlightProducts([params.product_id]);
      }

      if (params.type === 'sizes') {
        const product = params.product_id ? products.find((p) => p.id === params.product_id) : null;
        if (!product?.variants) {
          return JSON.stringify({ success: false, error: 'Product not found or has no size options' });
        }
        const sizeItems = product.variants.map((v: { name: string; price: number }) => ({
          name: v.name,
          price: v.price,
          image: null,
        }));
        onShowCustomizations({ type: 'sizes', items: sizeItems });
        const list = sizeItems.map((s: { name: string; price: number }) => `${s.name} — $${s.price.toFixed(2)}`);
        return JSON.stringify({ displayed: 'sizes', product: product.name, items: list });
      }

      const sourceItems = params.type === 'toppings' ? toppings : sauces;
      const customItems = sourceItems.map((t) => ({ name: t.name, price: t.price, image: t.image }));
      onShowCustomizations({ type: params.type, items: customItems });
      const list = customItems.map((t) => `${t.name}${t.price > 0 ? ` (+$${t.price.toFixed(2)})` : ' (free)'}`);
      return JSON.stringify({ displayed: params.type, items: list });
    },
    [onShowCustomizations, onHighlightProducts]
  );

  const handleCartApply = useCallback(
    (params: {
      action: string;
      product_name?: string;
      quantity?: number;
      variant?: string;
      toppings?: string[];
      sauces?: string[];
      line_item_id?: string;
    }) => {
      console.log('[tool] cart_apply', params);
      const currentItems = itemsRef.current;

      if (params.action === 'add' && params.product_name) {
        const product = findProduct(params.product_name);
        if (!product) {
          return JSON.stringify({ success: false, error: `Product "${params.product_name}" not found` });
        }

        let basePrice = product.basePrice;
        let variantName: string | null = null;

        if (params.variant && product.variants) {
          const vPrice = resolveVariantPrice(product, params.variant);
          if (vPrice !== null) {
            basePrice = vPrice;
            variantName = params.variant;
          }
        }

        let toppingNames: string[] = [];
        let sauceNames: string[] = [];

        if (product.toppingsCustomizable) {
          toppingNames = params.toppings ?? product.defaultToppings.map(
            (id: string) => toppings.find((t) => t.id === id)?.name ?? ''
          ).filter(Boolean);
          sauceNames = params.sauces ?? product.defaultSauces.map(
            (id: string) => sauces.find((s) => s.id === id)?.name ?? ''
          ).filter(Boolean);
        }

        const toppingsCost = resolveToppingsCost(toppingNames);

        addItem({
          productId: product.id,
          productName: product.name,
          basePrice,
          variant: variantName,
          toppings: toppingNames,
          sauces: sauceNames,
          toppingsCost,
          quantity: params.quantity ?? 1,
        });

        onItemAddedRef.current?.(product.id, product.image ?? null);

        return JSON.stringify({
          success: true,
          message: `Added ${params.quantity ?? 1}x ${product.name} to cart`,
          cart_summary: cartToAgentString(currentItems),
        });
      }

      if (params.action === 'update' && params.line_item_id) {
        // Update toppings/sauces if provided
        if (params.toppings || params.sauces) {
          const existingItem = currentItems.find((i) => i.id === params.line_item_id);
          if (existingItem) {
            const newToppings = params.toppings ?? existingItem.toppings;
            const newSauces = params.sauces ?? existingItem.sauces;
            const newToppingsCost = resolveToppingsCost(newToppings);
            updateItemDetails(params.line_item_id, newToppings, newSauces, newToppingsCost);
          }
        }
        // Update quantity if provided
        if (params.quantity !== undefined) {
          updateItemQuantity(params.line_item_id, params.quantity);
        }
        return JSON.stringify({ success: true, message: 'Item updated' });
      }

      if (params.action === 'remove') {
        if (params.line_item_id) {
          removeItem(params.line_item_id);
          return JSON.stringify({ success: true, message: 'Item removed' });
        }
        if (params.product_name) {
          const lower = params.product_name.toLowerCase();
          const item = currentItems.find((i) => i.productName.toLowerCase().includes(lower));
          if (item) {
            removeItem(item.id);
            return JSON.stringify({ success: true, message: `Removed ${item.productName}` });
          }
        }
        return JSON.stringify({ success: false, error: 'Item not found in cart' });
      }

      return JSON.stringify({ success: false, error: 'Unknown action' });
    },
    [addItem, updateItemQuantity, updateItemDetails, removeItem]
  );

  const handleSwitchLanguage = useCallback(
    (params: { language: string }) => {
      console.log('[tool] switch_language', params);
      const lang: Language = params.language === 'fr' ? 'fr' : 'en';
      setLanguage(lang);
      return JSON.stringify({ success: true, language: lang });
    },
    [setLanguage]
  );

  const handleGetCart = useCallback(() => {
    console.log('[tool] get_cart');
    return cartToAgentString(itemsRef.current);
  }, []);

  const handlePlaceOrder = useCallback(
    async (params: { confirm: boolean }) => {
      console.log('[tool] place_order', params);
      if (!params.confirm) {
        return JSON.stringify({
          success: false,
          message: 'Order not confirmed.',
          cart_summary: cartToAgentString(itemsRef.current),
        });
      }

      const currentItems = itemsRef.current;
      if (currentItems.length === 0) {
        return JSON.stringify({ success: false, error: 'Cart is empty' });
      }

      const totals = calculateTotals(currentItems);
      const orderId = String(Math.floor(1000 + Math.random() * 9000));

      if (sessionIdRef.current) {
        await confirmOrder(sessionIdRef.current, orderId, currentItems).catch(console.error);
        sessionIdRef.current = null;
      }

      clearCart();
      onOrderPlaced(orderId);

      return JSON.stringify({
        success: true,
        order_id: orderId,
        message: `Order placed! Order number: ${orderId}. Total: $${totals.total.toFixed(2)}.`,
      });
    },
    [clearCart, onOrderPlaced]
  );

  const conversation = useConversation({
    micMuted: isMuted,
    clientTools: {
      display_products: handleDisplayProducts,
      show_customizations: handleShowCustomizations,
      cart_apply: handleCartApply,
      get_cart: handleGetCart,
      place_order: handlePlaceOrder,
      switch_language: handleSwitchLanguage,
    },
    onConnect: () => setStatus('connected'),
    onDisconnect: () => {
      setStatus('idle');
      setIsMuted(false);
      tokenRef.current = null;
      fetchToken().catch(() => {});
      if (sessionIdRef.current && itemsRef.current.length === 0) {
        deleteOrder(sessionIdRef.current).catch(() => {});
      }
      sessionIdRef.current = null;
    },
    onError: (error) => {
      console.error('Voice agent error:', error);
      setStatus('idle');
    },
  });

  useImperativeHandle(ref, () => ({
    endSession: async () => {
      if (status === 'connected') {
        await conversation.endSession();
        setStatus('idle');
      }
    },
  }), [status, conversation]);

  const isSpeaking = conversation.isSpeaking;

  // Debounce "listening" label to avoid rapid flicker between agent audio chunks
  const [displaySpeaking, setDisplaySpeaking] = useState(false);
  const speakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (isSpeaking) {
      if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
      setDisplaySpeaking(true);
    } else {
      speakingTimeoutRef.current = setTimeout(() => setDisplaySpeaking(false), 1500);
    }
    return () => {
      if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
    };
  }, [isSpeaking]);


  const toggleConversation = async () => {
    if (status === 'connected') {
      await conversation.endSession();
      setStatus('idle');
      return;
    }

    setStatus('connecting');
    try {
      const token = await getToken();
      sessionIdRef.current = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await conversation.startSession({
        conversationToken: token,
        dynamicVariables: {
          menu: MENU_STRING,
          restaurant_name: storeConfig.name,
        },
      });
    } catch (err) {
      console.error('Failed to start voice session:', err);
      tokenRef.current = null;
      setStatus('idle');
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  // Waveform bars config — 5 bars with staggered animation delays
  const bars = [
    { scale: 0.6, delay: '0ms' },
    { scale: 1.0, delay: '120ms' },
    { scale: 0.7, delay: '240ms' },
    { scale: 0.9, delay: '60ms' },
    { scale: 0.5, delay: '180ms' },
  ];

  return (
    <div className={cn(
      'absolute right-4 z-40 bottom-4 transition-[bottom] duration-200',
      hasCartItems && 'max-lg:bottom-20',
    )}>
      {/* IDLE — Mic orb with pulse */}
      {status !== 'connected' && (
        <div className="flex flex-col items-center gap-2">
          <div className="relative flex items-center justify-center" style={{ width: 68, height: 68 }}>
            {status === 'idle' && (
              <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
            )}
            <button
              className={cn(
                'relative z-10 flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer',
                'h-14 w-14 shadow-xl',
                status === 'idle' && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-110',
                status === 'connecting' && 'bg-muted text-muted-foreground',
              )}
              onClick={toggleConversation}
              disabled={status === 'connecting'}
              aria-label={status === 'idle' ? 'Start voice order' : 'Connecting'}
            >
              {status === 'connecting' ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Mic className="h-6 w-6" />
              )}
            </button>
          </div>
          {status === 'idle' && (
            <span className="text-[11px] font-medium text-muted-foreground">
              {t('tap_to_order')}
            </span>
          )}
        </div>
      )}

      {/* CONNECTED — Unified live capsule */}
      {status === 'connected' && (
        <div className="voice-pill flex items-center gap-3 rounded-full bg-card/95 border shadow-xl backdrop-blur-sm pl-5 pr-1.5 py-1.5">
          {/* Animated waveform bars */}
          <div className="flex items-end gap-[3px] h-5">
            {bars.map((bar, i) => (
              <div
                key={i}
                className={cn('voice-bar w-[3.5px] rounded-full', isMuted ? 'bg-muted-foreground/40' : 'bg-primary')}
                style={{ animationDelay: bar.delay, animationPlayState: isMuted ? 'paused' : 'running' }}
              />
            ))}
          </div>

          {/* Status text */}
          <span className="text-sm font-medium whitespace-nowrap select-none">
            {isMuted ? 'Muted' : displaySpeaking ? t('ai_speaking') : t('listening')}
          </span>

          {/* Mute button */}
          <button
            className={cn(
              'flex items-center justify-center rounded-full h-11 w-11 shrink-0 cursor-pointer transition-colors',
              isMuted
                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
            )}
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          {/* End button — integrated into the capsule */}
          <button
            className="flex items-center justify-center rounded-full bg-primary text-primary-foreground h-11 w-11 shrink-0 cursor-pointer hover:bg-primary/90 transition-colors"
            onClick={toggleConversation}
            aria-label="End voice session"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
});
