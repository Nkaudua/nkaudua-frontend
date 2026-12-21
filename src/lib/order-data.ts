import { api } from './api';
import { getToken } from './admin-auth';
import { ORDER_LABEL, type ApiOrder, type OrderView } from './orders';

/* Reads one order and its delivery for the signed-in customer. Null if it isn't theirs or doesn't exist. */
export async function fetchOrder(id: string): Promise<OrderView | null> {
  const token = await getToken();
  if (!token || !/^[\w-]{4,64}$/.test(id)) return null;
  const [order, delivery] = await Promise.all([
    api<{ order: ApiOrder }>(`/orders/${encodeURIComponent(id)}`, { token }),
    api<{ delivery?: { status?: string } }>(`/deliveries/${encodeURIComponent(id)}`, { token }),
  ]);
  if (!order.ok) return null;
  const o = order.data.order;
  return {
    id: o.id,
    status: o.status,
    label: ORDER_LABEL[o.status] ?? o.status,
    total: o.total_kobo / 100,
    createdAt: o.created_at,
    delivery: delivery.ok ? delivery.data.delivery?.status ?? null : null,
  };
}

export async function fetchMyOrders(): Promise<ApiOrder[] | null> {
  const res = await api<{ orders: ApiOrder[] }>('/orders', { token: await getToken() });
  return res.ok ? res.data.orders : null;
}
