'use server';

import { readOrder } from './order-store';
import type { Order } from './orders';

/* Checkout is closed until it is connected to the API (POST /orders). */
export async function placeOrder(_input: { customer: Order['customer']; lines: { id: string; qty: number }[] }): Promise<{ id: string } | { error: string }> {
  return { error: 'Checkout is not open yet. Please try again soon.' };
}

/* For the public tracking page: no names, phones or addresses. */
export async function trackOrder(id: string) {
  const clean = String(id).trim().replace(/^#/, '').toUpperCase();
  if (!/^NK[0-9A-F]{8}$/.test(clean)) return null;
  const order = await readOrder(clean);
  return order && { id: order.id, createdAt: order.createdAt, total: order.total, status: order.status };
}
