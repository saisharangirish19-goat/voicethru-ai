import { db } from './firebase';
import { doc, setDoc, updateDoc, deleteDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export async function deleteOrder(sessionId: string) {
  await deleteDoc(doc(db, 'orders', sessionId));
}

export type OrderStatus = 'draft' | 'confirmed' | 'preparing' | 'ready' | 'completed';

export async function updateOrderStatus(sessionId: string, status: OrderStatus) {
  const ref = doc(db, 'orders', sessionId);
  await updateDoc(ref, { status, updatedAt: serverTimestamp() });
}
import type { CartLineItem } from './cart-context';
import { calculateTotals } from './cart-utils';

export async function getOrderItems(sessionId: string): Promise<CartLineItem[]> {
  const ref = doc(db, 'orders', sessionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return [];
  return (snap.data().items ?? []) as CartLineItem[];
}

export async function upsertDraftOrder(
  sessionId: string,
  items: CartLineItem[],
  orderType: 'drive-thru' | 'phone' = 'drive-thru'
) {
  const totals = calculateTotals(items);
  const ref = doc(db, 'orders', sessionId);
  await setDoc(
    ref,
    {
      sessionId,
      status: 'draft',
      orderType,
      items,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function initOrder(sessionId: string) {
  const ref = doc(db, 'orders', sessionId);
  await setDoc(
    ref,
    {
      sessionId,
      status: 'draft',
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      itemCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function confirmOrder(
  sessionId: string,
  orderId: string,
  items: CartLineItem[],
  orderType: 'drive-thru' | 'phone' = 'drive-thru',
  customerName?: string
) {
  const totals = calculateTotals(items);
  const ref = doc(db, 'orders', sessionId);
  await setDoc(ref, {
    sessionId,
    status: 'confirmed',
    orderId,
    orderType,
    ...(customerName ? { customerName } : {}),
    items,
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}
