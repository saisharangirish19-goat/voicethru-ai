'use client';

import { useEffect, useState, useTransition } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateOrderStatus, deleteOrder, type OrderStatus } from '@/lib/orders-db';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { CheckCircle2, Clock, ShoppingBag, ChefHat, Bell, Trash2, Phone, Car } from 'lucide-react';
import type { CartLineItem } from '@/lib/cart-context';

interface Order {
  sessionId: string;
  status: OrderStatus;
  items: CartLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  orderId?: string;
  orderType?: 'drive-thru' | 'phone';
  customerName?: string;
  createdAt?: { toDate: () => Date };
  updatedAt?: { toDate: () => Date };
}

type FilterTab = 'active' | 'completed';

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; badgeClass: string; dotClass?: string }
> = {
  draft: {
    label: 'Incoming',
    color: 'text-green-600 dark:text-green-400',
    badgeClass: 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30',
    dotClass: 'bg-green-500',
  },
  confirmed: {
    label: 'New Order',
    color: 'text-amber-600 dark:text-amber-400',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  preparing: {
    label: 'Preparing',
    color: 'text-blue-600 dark:text-blue-400',
    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  },
  ready: {
    label: 'Ready',
    color: 'text-violet-600 dark:text-violet-400',
    badgeClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30',
  },
  completed: {
    label: 'Completed',
    color: 'text-muted-foreground',
    badgeClass: '',
  },
};

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  confirmed: { status: 'preparing', label: 'Start Preparing' },
  preparing: { status: 'ready', label: 'Mark Ready' },
  ready: { status: 'completed', label: 'Complete Order' },
};

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

function OrderCard({ order }: { order: Order }) {
  const [, startTransition] = useTransition();
  const [tick, setTick] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 10_000);
    return () => clearInterval(id);
  }, []);

  const config = STATUS_CONFIG[order.status];
  const nextAction = NEXT_STATUS[order.status];
  const updatedAt = order.updatedAt?.toDate();
  const isDraft = order.status === 'draft';

  function handleAdvance() {
    if (!nextAction) return;
    startTransition(() => {
      updateOrderStatus(order.sessionId, nextAction.status).catch(console.error);
    });
  }

  return (
    <div
      className={`rounded-xl border bg-card p-4 flex flex-col gap-3 transition-all duration-300 ${
        isDraft
          ? 'border-green-500/40 shadow-green-500/10 shadow-lg'
          : order.status === 'confirmed'
          ? 'border-amber-500/30'
          : order.status === 'preparing'
          ? 'border-blue-500/30'
          : order.status === 'ready'
          ? 'border-violet-500/30'
          : 'border-border opacity-60'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {isDraft ? (
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
            </span>
          ) : order.status === 'completed' ? (
            <CheckCircle2 className={`h-4 w-4 shrink-0 ${config.color}`} />
          ) : order.status === 'ready' ? (
            <Bell className={`h-4 w-4 shrink-0 ${config.color}`} />
          ) : order.status === 'preparing' ? (
            <ChefHat className={`h-4 w-4 shrink-0 ${config.color}`} />
          ) : (
            <ShoppingBag className={`h-4 w-4 shrink-0 ${config.color}`} />
          )}
          <div className="flex flex-col">
            <span className={`text-sm font-semibold leading-tight ${config.color}`}>
              {order.orderId ?? config.label}
            </span>
            {order.customerName && (
              <span className="text-[11px] text-muted-foreground leading-tight">{order.customerName}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {order.orderType === 'phone' ? (
            <span className="flex items-center gap-1 text-[10px] font-medium text-blue-500 bg-blue-500/10 border border-blue-500/20 rounded px-1.5 py-0.5">
              <Phone className="h-2.5 w-2.5" />
              Phone
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] font-medium text-orange-500 bg-orange-500/10 border border-orange-500/20 rounded px-1.5 py-0.5">
              <Car className="h-2.5 w-2.5" />
              Drive-Thru
            </span>
          )}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {updatedAt ? timeAgo(updatedAt) : '—'}
          </div>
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
                <span className="font-medium leading-tight">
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
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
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
              <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (13%)</span><span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-foreground text-sm mt-0.5">
              <span>Total</span><span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </>
      )}

      {/* Footer: status badge + action */}
      <div className="flex items-center justify-between gap-2">
        <Badge variant="outline" className={`text-[11px] ${config.badgeClass}`}>
          {config.label}
        </Badge>
        <div className="flex items-center gap-2">
          {nextAction && (
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleAdvance}>
              {nextAction.label}
            </Button>
          )}
          <>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>

              <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Delete order?</DialogTitle>
                    <DialogDescription>
                      {order.orderId ?? 'This order'} will be permanently removed.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        deleteOrder(order.sessionId).catch(console.error);
                        setConfirmOpen(false);
                      }}
                    >
                      Delete
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
          </>
        </div>
      </div>
    </div>
  );
}

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('active');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('updatedAt', 'desc'));
    return onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ ...(d.data() as Order), sessionId: d.id })));
      setLoading(false);
    });
  }, []);

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const sortByDraftFirst = (list: Order[]) =>
    [...list].sort((a, b) => (a.status === 'draft' ? -1 : b.status === 'draft' ? 1 : 0));
  const visible = sortByDraftFirst(filter === 'active' ? activeOrders : completedOrders);
  const counts = Object.fromEntries(
    (['draft', 'confirmed', 'preparing', 'ready', 'completed'] as OrderStatus[]).map((s) => [
      s,
      orders.filter((o) => o.status === s).length,
    ])
  );
  const activeCount = (counts.draft ?? 0) + (counts.confirmed ?? 0) + (counts.preparing ?? 0) + (counts.ready ?? 0);

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="flex h-[72px] items-center justify-between px-6 border-b">
        <h1 className="text-xl font-bold tracking-tight">Orders</h1>
        {(counts.draft ?? 0) > 0 && (
          <div className="flex items-center gap-1.5 text-sm font-medium text-green-600 dark:text-green-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            {counts.draft} live
          </div>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 px-6 py-3 border-b overflow-x-auto no-scrollbar">
        {FILTER_TABS.map(({ value, label }) => {
          const count = value === 'active' ? activeOrders.length : completedOrders.length;
          return (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                filter === value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {label}
              {value === 'active' && count > 0 && (
                <span
                  className={`text-[10px] rounded-full px-1.5 py-0 min-w-[18px] text-center tabular-nums ${
                    filter === value ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            Connecting…
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-muted-foreground">
            <ShoppingBag className="h-8 w-8 opacity-30" />
            <p className="text-sm">{filter === 'active' ? 'No active orders' : 'No completed orders yet'}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((order) => (
              <OrderCard key={order.sessionId} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
