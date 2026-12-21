'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getToken, isAdmin, sendCode, signIn, signOut } from '@/lib/admin-auth';
import { api } from '@/lib/api';
import { storage, uploadPhoto, type ApiProduct } from '@/lib/catalog';
import { readOrder, writeOrder } from '@/lib/order-store';
import { STATUSES } from '@/lib/orders';

export type AdminState = { ok?: boolean; error?: string };
export type LoginState = { sentTo?: string; error?: string };

export async function login(previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const code = String(form.get('code') ?? '').trim();
  if (!previous.sentTo) {
    const error = await sendCode(email);
    return error ? { error } : { sentTo: email };
  }
  const error = await signIn(email, code);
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

export async function setOrderStatus(id: string, status: string): Promise<AdminState> {
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };
  const next = STATUSES.find((s) => s === status);
  const order = /^NK[0-9A-F]{8}$/.test(id) ? await readOrder(id) : null;
  if (!next || !order) return { error: 'That order could not be updated.' };
  try {
    await writeOrder({ ...order, status: next });
  } catch (error) {
    console.error('Could not update order', error);
    return { error: 'Could not save. Try again.' };
  }
  revalidatePath('/admin');
  return { ok: true };
}
