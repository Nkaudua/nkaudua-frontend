import { api } from './api';
import { getToken } from './admin-auth';
import { ORDER_LABEL, type ApiOrder, type OrderView } from './orders';

/* Reads one order and its delivery for the signed-in customer. Null if it isn't theirs or doesn't exist. */
export async function fetchOrder(id: string): Promise<OrderView | null> {
  const token = await getToken();
  if (!token || !/^[\w-]{4,64}$/.test(id)) return null;
  const order = await api<{ order: ApiOrder; delivery?: { status?: string } | null }>(`/orders/${encodeURIComponent(id)}`, { token });
  if (!order.ok) return null;
  const o = order.data.order;
  // The order reply carries the delivery; the deliveries call only takes the long id.
  const delivery = order.data.delivery ? { ok: true as const, data: { delivery: order.data.delivery } } : await api<{ delivery?: { status?: string } }>(`/deliveries/${encodeURIComponent(o.id)}`, { token });
  return {
    id: o.id,
    code: o.code ?? undefined,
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
