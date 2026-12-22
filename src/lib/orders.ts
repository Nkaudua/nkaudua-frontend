/* Orders come from the backend API. Money there is in kobo. */
export type PaymentMethod = 'paystack' | 'pay_on_delivery';

export interface ApiOrder {
  id: string;
  code?: string | null;
  status: string;
  total_kobo: number;
  created_at?: string;
}

export const ORDER_LABEL: Record<string, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Order confirmed',
  confirmed: 'Order confirmed',
  cancelled: 'Cancelled (not paid in time)',
  refund_due: 'Payment received after cancellation. Your refund is coming.',
};

export const DELIVERY_LABEL: Record<string, string> = {
  awaiting_payment: 'Waiting for payment',
  awaiting_dispatch: 'Preparing your order',
  assigned: 'Preparing your order',
  on_the_way: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STEPS = ['Order received', 'Being prepared', 'On the way', 'Delivered'];

/* How many steps are done, from the delivery status (or, failing that, the order status). */
export function stepsDone(order: string, delivery: string | null) {
  if (delivery === 'delivered') return 4;
  if (delivery === 'on_the_way') return 3;
  if (delivery === 'awaiting_dispatch' || delivery === 'assigned') return 2;
  if (delivery) return delivery === 'cancelled' ? 0 : 1;
  return order === 'paid' || order === 'confirmed' ? 2 : order === 'pending_payment' ? 1 : 0;
}

export interface OrderView {
  id: string;
  code?: string; // the tracking number, like NK-4821356
  status: string;
  label: string;
  total: number;
  createdAt?: string;
  delivery: string | null;
}
