import { NextRequest, NextResponse } from 'next/server';
import { getOrderItems, confirmOrder } from '@/lib/orders-db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { session_id, customer_name, confirm } = body;

  if (!session_id) return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  if (!confirm) return NextResponse.json({ error: 'Order not confirmed by customer.' }, { status: 400 });

  const items = await getOrderItems(session_id);
  if (items.length === 0) {
    return NextResponse.json({ error: 'Cart is empty — nothing to place.' }, { status: 400 });
  }

  const orderId = String(Math.floor(1000 + Math.random() * 9000));
  await confirmOrder(session_id, orderId, items, 'phone', customer_name ?? undefined);

  return NextResponse.json({
    success: true,
    order_id: orderId,
    message: `Order #${orderId} placed successfully! We'll have it ready for you shortly.`,
  });
}
