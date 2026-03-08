import { NextRequest, NextResponse } from 'next/server';
import { getOrderItems } from '@/lib/orders-db';
import { cartToAgentString } from '@/lib/cart-utils';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { session_id } = body;

  if (!session_id) return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });

  const items = await getOrderItems(session_id);
  return NextResponse.json({ cart: cartToAgentString(items) });
}
