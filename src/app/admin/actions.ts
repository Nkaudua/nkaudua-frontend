'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getToken, isAdmin, sendCode, signIn, signOut, type LoginState } from '@/lib/admin-auth';
import { api } from '@/lib/api';
import { storage, uploadPhoto, type ApiProduct } from '@/lib/catalog';

export type AdminState = { ok?: boolean; error?: string };
export interface Delivery { orderId: string; status: string; address: string; area: string; phone: string }

export async function login(previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const code = String(form.get('code') ?? '').trim();
  if (!previous.sentTo) {
    const error = await sendCode(email);
    return error ? { error } : { sentTo: email };
  }
  const error = await signIn(email, code, true);
  if (error) return { sentTo: email, error };
  redirect('/admin');
}

export async function logout() {
  await signOut();
  redirect('/admin/login');
}

export async function saveProduct(_previous: AdminState, form: FormData): Promise<AdminState> {
  // Server actions can be called directly, so check here as well as on the page.
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };
  const token = await getToken();

  const text = (key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);
  const id = text('id', 80);
  const name = text('name', 60);
  const price = Math.round(Number(form.get('price')));
  const stock = Math.round(Number(form.get('stock')));
  if (name.length < 2) return { error: 'Enter a product name.' };
  if (!(price > 0 && price <= 10_000_000)) return { error: 'Enter a price above 0.' };
  if (!(stock >= 0 && stock <= 1_000_000)) return { error: 'Enter the stock, 0 or more.' };

  const photo = form.get('photo');
  let imageUrl: string | undefined;
  if (photo instanceof File && photo.size > 0) {
    if (photo.type !== 'image/jpeg' || photo.size > 900_000) return { error: 'That photo could not be used. Try another one.' };
    if (!storage()) return { error: 'Photo upload is not set up. Save without a photo.' };
    try {
      imageUrl = await uploadPhoto(`${Date.now()}.jpg`, photo);
    } catch (error) {
      console.error('Could not upload photo', error);
      return { error: 'Could not upload the photo. Try again.' };
    }
  }

  // When editing, send the current photo back so the update does not wipe it.
  if (id && !imageUrl) {
    const current = await api<{ product?: ApiProduct } & ApiProduct>(`/products/${encodeURIComponent(id)}`);
    if (!current.ok) return { error: current.error };
    imageUrl = (current.data.product ?? current.data).image_url;
  }

  const body = { name, description: text('description', 1000), priceKobo: price * 100, imageUrl, stockHint: stock };
  const saved = await api<{ product?: { id: string }; id?: string }>(id ? `/products/${encodeURIComponent(id)}` : '/products', { method: id ? 'PUT' : 'POST', body, token });
  if (!saved.ok) return { error: saved.error };

  // If the admin didn't touch the stock box, keep the live figure: orders may have changed it.
  const productId = id || saved.data.product?.id || saved.data.id;
  if (!id || stock !== Math.round(Number(form.get('stockWas')))) {
    const res = productId ? await api(`/inventory/${encodeURIComponent(productId)}`, { method: 'PUT', body: { available: stock }, token }) : null;
    if (!res?.ok) return { error: 'The product was saved, but its stock was not. Edit it and set the stock again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}

const DELIVERY_STATUSES = ['on_the_way', 'delivered'];

export async function listDeliveries(status: string): Promise<{ deliveries: Delivery[] } | { error: string }> {
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };
  const res = await api<{ deliveries?: Record<string, unknown>[] }>(`/deliveries${status ? `?status=${encodeURIComponent(status)}` : ''}`, { token: await getToken() });
  if (!res.ok) return { error: res.error };
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    deliveries: (res.data.deliveries ?? []).map((d) => ({
      orderId: str(d.orderId ?? d.order_id ?? d.id),
      status: str(d.status),
      address: str(d.address),
      area: str(d.area),
      phone: str(d.phone),
    })),
  };
}

export async function setDeliveryStatus(orderId: string, status: string): Promise<AdminState> {
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };
  if (!DELIVERY_STATUSES.includes(status)) return { error: 'That status is not allowed.' };
  const res = await api(`/deliveries/${encodeURIComponent(orderId)}/status`, { method: 'POST', body: { status }, token: await getToken() });
  return res.ok ? { ok: true } : { error: res.error };
}
