'use server';

import { randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { getToken, getUser } from './admin-auth';
import { api } from './api';
import { fetchOrder } from './order-data';
import type { PaymentMethod } from './orders';

export interface CheckoutInput {
  key: string; // new for each checkout attempt, reused if the same attempt is retried
  method: PaymentMethod;
  email?: string; // guests only
  delivery: { phone: string; address: string; area: string; landmark?: string; description?: string };
  items: { productId: string; quantity: number }[];
  marketItems?: { itemId?: string; name: string; unit: string; quantity: number }[]; // market list: priced by the server
}

export type CheckoutResult = { orderId: string; payUrl?: string; paymentMissing?: boolean } | { error: string; newKey?: boolean };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const paystack = (url: unknown): url is string => typeof url === 'string' && /^https:\/\/[a-z0-9.-]*paystack\.(com|co)\//i.test(url);

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const delivery = {
    phone: text(input.delivery?.phone, 20).replace(/\s+/g, ''),
    address: text(input.delivery?.address, 300),
    area: text(input.delivery?.area, 100),
    landmark: text(input.delivery?.landmark, 200) || undefined,
    description: text(input.delivery?.description, 1000) || undefined,
  };
  if (!/^(0|\+234)\d{10}$/.test(delivery.phone)) return { error: 'Enter a phone number like 0803 123 4567.' };
  if (!delivery.address || !delivery.area) return { error: 'Fill in your address and area.' };
  const marketItems = (Array.isArray(input.marketItems) ? input.marketItems : []).map((m) => ({ name: text(m.name, 80), unit: text(m.unit, 30), quantity: Math.round(Number(m.quantity)), ...(m.itemId ? { itemId: text(m.itemId, 80) } : {}) }));
  if (marketItems.some((m) => !m.name || !m.unit || !(m.quantity >= 1 && m.quantity <= 100)) || marketItems.length > 50) return { error: 'Check your market list items and try again.' };
  if (!Array.isArray(input.items) || input.items.length > 50 || (!input.items.length && !marketItems.length)) return { error: 'Check your cart and try again.' };
  if (input.method !== 'paystack' && input.method !== 'pay_on_delivery') return { error: 'Choose how you will pay.' };
  if (!/^[\w-]{8,80}$/.test(input.key)) return { error: 'Please try again.' };

  const signedIn = Boolean(await getUser());
  const email = text(input.email, 120).toLowerCase();
  if (!signedIn && !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter your email so we can send your receipt.' };

  const token = signedIn ? await getToken() : undefined;
  // Paystack sends the customer back to the site they ordered from.
  const host = (await headers()).get('host') ?? '';
  const returnUrl = /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) ? `https://${host}/order-status` : undefined;
  const request = () =>
    api<{ order: { id: string }; payment: { authorizationUrl?: string } | null }>('/orders', {
      method: 'POST',
      token,
      headers: { 'Idempotency-Key': input.key, ...(signedIn ? {} : { 'X-Guest-Id': randomUUID() }) },
      body: { paymentMethod: input.method, delivery, items: input.items.map((i) => ({ productId: String(i.productId), quantity: Math.round(Number(i.quantity)) })), ...(marketItems.length ? { marketItems } : {}), ...(returnUrl ? { returnUrl } : {}), ...(signedIn ? {} : { guest: { email } }) },
    });

  let res = await request();
  // "Still being placed": wait a moment and ask again with the same key.
  for (let tries = 0; !res.ok && res.status === 409 && /still being placed/i.test(res.error) && tries < 3; tries++) {
    await wait(1500);
    res = await request();
  }

  if (!res.ok) {
    const noPrice = (res.details as { noPrice?: { name?: string; unit?: string }[] }).noPrice;
    if (res.status === 409 && noPrice?.length) return { error: `No price is set yet for ${noPrice.map((x) => `${x.name} (${x.unit})`).join(', ')}. Remove ${noPrice.length > 1 ? 'them' : 'it'} from your cart to continue.` };
    if (res.status === 409) return { error: /stock|available/i.test(res.error) ? `${res.error[0].toUpperCase()}${res.error.slice(1)}. Update your cart and try again.` : res.error };
    if (res.status === 422) return { error: 'Your order details changed. Please press Place Order again.', newKey: true };
    if (res.status === 502) return { error: 'We could not reach the payment service. Please try again.' };
    return { error: res.error };
  }

  const orderId = res.data.order.id;
  if (input.method === 'pay_on_delivery') return { orderId };
  const url = res.data.payment?.authorizationUrl;
  return paystack(url) ? { orderId, payUrl: url } : { orderId, paymentMissing: true };
}

/* "Try again" after a failed payment: the same link every time, never a second charge. */
export async function retryPayment(orderId: string): Promise<{ payUrl: string } | { error: string }> {
  const token = await getToken();
  if (!token) return { error: 'Sign in to try again.' };
  const res = await api<{ payment?: { authorizationUrl?: string } }>(`/orders/${encodeURIComponent(orderId)}/payment`, { method: 'POST', token });
  if (!res.ok) return { error: res.error };
  const url = res.data.payment?.authorizationUrl;
  return paystack(url) ? { payUrl: url } : { error: 'We could not get a payment link. Try again shortly.' };
}

/* For the tracking and payment-result pages. */
export async function trackOrder(id: string) {
  return fetchOrder(String(id).trim().replace(/^#/, ''));
}

export interface Quote { productsKobo: number; marketKobo: number; deliveryKobo: number; serviceKobo: number; totalKobo: number }

/* The server's own total for a cart, before paying. Nothing is saved or charged. */
export async function quoteOrder(input: Omit<CheckoutInput, 'key' | 'method'> & { method: PaymentMethod }): Promise<Quote | null> {
  const signedIn = Boolean(await getUser());
  const token = signedIn ? await getToken() : undefined;
  const marketItems = (input.marketItems ?? []).slice(0, 50).map((m) => ({ ...(m.itemId ? { itemId: String(m.itemId) } : { name: String(m.name) }), unit: String(m.unit), quantity: Math.round(Number(m.quantity)) }));
  const res = await api<{ totals?: Record<string, number> }>('/orders/quote', {
    method: 'POST',
    token,
    body: { paymentMethod: input.method, delivery: input.delivery, items: (input.items ?? []).map((i) => ({ productId: String(i.productId), quantity: Math.round(Number(i.quantity)) })), marketItems, ...(signedIn || !input.email ? {} : { guest: { email: input.email } }) },
  }).catch(() => null);
  const t = res && res.ok ? res.data.totals : null;
  if (!t || typeof t.totalKobo !== 'number') return null;
  return { productsKobo: t.productsSubtotalKobo ?? 0, marketKobo: t.marketSubtotalKobo ?? 0, deliveryKobo: t.deliveryFeeKobo ?? 0, serviceKobo: t.serviceFeeKobo ?? 0, totalKobo: t.totalKobo };
}
