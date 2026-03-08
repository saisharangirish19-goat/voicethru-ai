'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { storeConfig } from '@/lib/store-config';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, Clock, ShoppingBag } from 'lucide-react';
import type { CartLineItem } from '@/lib/cart-context';

interface Order {
  sessionId: string;
  status: 'draft' | 'confirmed';
  items: CartLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  orderId?: string;
  createdAt?: { toDate: () => Date };
  updatedAt?: { toDate: () => Date };
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

function OrderCard({ order }: { order: Order }) {
  const [tick, setTick] = useState(0);

  // Re-render every 10s to update "X ago" timestamps
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 10_000);
    return () => clearInterval(id);
  }, []);

  const isDraft = order.status === 'draft';
  const updatedAt = order.updatedAt?.toDate();

  return (
    <div
      className={`rounded-xl border bg-card p-4 flex flex-col gap-3 transition-all duration-300 ${
        isDraft ? 'border-green-500/40 shadow-green-500/10 shadow-lg' : 'border-border'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {isDraft ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                Incoming Order
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {order.orderId ?? 'Confirmed'}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {updatedAt ? timeAgo(updatedAt) : '—'}
        </div>
      </div>

      {/* Items */}
      <div className="flex flex-col gap-1.5">
        {order.items.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">Waiting for items…</p>
        ) : (
          order.items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-2 text-sm">
              <div className="flex flex-col">
                <span className="font-medium">
                  {item.quantity}× {item.productName}
                  {item.variant && (
                    <span className="text-muted-foreground font-normal"> ({item.variant})</span>
                  )}
                </span>
                {(item.toppings.length > 0 || item.sauces.length > 0) && (
                  <span className="text-[11px] text-muted-foreground">
                    {[
                      item.toppings.length > 0 && item.toppings.join(', '),
                      item.sauces.length > 0 && item.sauces.join(', '),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                ${item.lineTotal.toFixed(2)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Totals */}
      {order.items.length > 0 && (
        <>
          <Separator />
          <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (13%)</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-foreground text-sm mt-0.5">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </>
      )}

      {/* Footer badge */}
      <div className="flex justify-between items-center">
        <span className="text-[11px] text-muted-foreground font-mono truncate max-w-[140px]">
          {order.sessionId.slice(0, 20)}…
        </span>
        <Badge
          variant={isDraft ? 'default' : 'secondary'}
          className={isDraft ? 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30' : ''}
        >
          {isDraft ? 'Live' : 'Done'}
        </Badge>
      </div>
    </div>
  );
}

export default function StorePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('updatedAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ ...(d.data() as Order), sessionId: d.id }));
      setOrders(docs);
      setLoading(false);
    });
    return unsub;
  }, []);

  const draft = orders.filter((o) => o.status === 'draft');
  const confirmed = orders.filter((o) => o.status === 'confirmed');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="flex items-center gap-3 px-6 py-4 shadow-sm"
        style={{ background: storeConfig.brand.headerBg }}
      >
        <Image
          src={storeConfig.logo}
          alt={storeConfig.name}
          width={40}
          height={40}
          className="shrink-0"
        />
        <div className="flex-1">
          <h1 className="text-lg font-bold text-white leading-none">{storeConfig.name}</h1>
          <p className="text-xs mt-0.5" style={{ color: storeConfig.brand.headerSubtext }}>
            Live Order Board
          </p>
        </div>
        <div className="flex items-center gap-2">
          {draft.length > 0 && (
            <Badge className="bg-green-500 text-white border-0 gap-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
              </span>
              {draft.length} live
            </Badge>
          )}
          <Badge variant="secondary" className="gap-1">
            <ShoppingBag className="h-3 w-3" />
            {confirmed.length} today
          </Badge>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            Connecting to live orders…
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-muted-foreground">
            <ShoppingBag className="h-8 w-8 opacity-30" />
            <p className="text-sm">No orders yet. Waiting for customers…</p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Active / Draft */}
            {draft.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                  </span>
                  <h2 className="text-base font-semibold">Active Orders</h2>
                  <Badge variant="outline" className="text-xs">{draft.length}</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {draft.map((order) => (
                    <OrderCard key={order.sessionId} order={order} />
                  ))}
                </div>
              </section>
            )}

            {/* Confirmed */}
            {confirmed.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="h-4 w-4 text-blue-500" />
                  <h2 className="text-base font-semibold">Completed Orders</h2>
                  <Badge variant="outline" className="text-xs">{confirmed.length}</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {confirmed.map((order) => (
                    <OrderCard key={order.sessionId} order={order} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
