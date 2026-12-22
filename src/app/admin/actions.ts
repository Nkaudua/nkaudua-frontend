'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getToken, isAdmin, isSuperAdmin, sendCode, signIn, signOut, type LoginState } from '@/lib/admin-auth';
import { api } from '@/lib/api';

export type AdminState = { ok?: boolean; error?: string };
export type AdminReply = { ok: true; data: unknown } | { ok: false; error: string; expired?: boolean };

export async function login(previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const code = String(form.get('code') ?? '').trim();
  if (!previous.sentTo) {
    const error = await sendCode(email);
    return error ? { error } : { sentTo: email };
  }
  if (form.get('intent') === 'resend') {
    const error = await sendCode(email);
    return error ? { sentTo: email, error } : { sentTo: email, notice: 'We sent you a new code.' };
  }
  const error = await signIn(email, code, true);
  if (error) return { sentTo: email, error };
  redirect('/admin');
}

export async function superLogin(previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const code = String(form.get('code') ?? '').trim();
  if (!previous.sentTo) {
    // Only super admin emails get a code from this page.
    const listed = (process.env.SUPER_ADMIN_EMAILS ?? '').toLowerCase().split(',').map((e) => e.trim());
    if (!listed.includes(email)) return { error: 'This email is not a super admin.' };
    const error = await sendCode(email);
    return error ? { error } : { sentTo: email };
  }
  if (form.get('intent') === 'resend') {
    const error = await sendCode(email);
    return error ? { sentTo: email, error } : { sentTo: email, notice: 'We sent you a new code.' };
  }
  const error = await signIn(email, code, true, true);
  if (error) return { sentTo: email, error };
  redirect('/super');
}

export async function superLogout() {
  await signOut();
  redirect('/super/login');
}

export async function logout() {
  await signOut();
  redirect('/admin/login');
}

/* The only calls the admin screens may make. Anything else is refused here, before it reaches the API. */
const Q = '(\\?[\\w%=&,.:@+-]*)?';
const ALLOWED: [string, RegExp][] = [
  ['GET', new RegExp(`^/admin/(orders|analytics|inventory|products|staff|audit)(/[\\w.-]+)?${Q}$`)],
  ['POST', /^\/admin\/orders\/[\w-]+\/(cancel|refunded|cash-collected)$/],
  ['POST', /^\/admin\/staff$/],
  ['DELETE', /^\/admin\/staff\/[^/?#]+$/],
  ['GET', new RegExp(`^/deliveries${Q}$`)],
  ['POST', /^\/deliveries\/[\w-]+\/status$/],
  ['PUT', /^\/inventory\/[\w-]+$/],
  ['PUT', /^\/products\/[\w-]+$/],
  ['DELETE', /^\/products\/[\w-]+$/],
];

export async function adminRequest(method: string, path: string, body?: unknown): Promise<AdminReply> {
  if (!(await isAdmin())) return { ok: false, error: 'Your session ended. Sign in again.', expired: true };
  if (!ALLOWED.some(([m, re]) => m === method && re.test(path))) return { ok: false, error: 'That request is not allowed.' };
  // Adding and removing admins is for the super admin only.
  if (/^\/admin\/staff/.test(path) && !(await isSuperAdmin())) return { ok: false, error: 'Only the super admin can manage admins.' };
  const res = await api<unknown>(path, { method, body, token: await getToken() });
  if (res.ok) {
    if (method !== 'GET') revalidatePath('/', 'layout');
    return { ok: true, data: res.data };
  }
  return res.status === 401 ? { ok: false, error: 'Your session ended. Sign in again.', expired: true } : { ok: false, error: res.error };
}

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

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
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (!PHOTO_TYPES.includes(photo.type) || photo.size > 900_000)) return { error: 'That photo could not be used. Try another one.' };

  const body = { name, description: text('description', 1000), priceKobo: price * 100, stockHint: stock, ...(id ? { active: form.get('active') === 'on' } : {}) };
  const saved = await api<{ product?: { id: string }; id?: string }>(id ? `/products/${encodeURIComponent(id)}` : '/products', { method: id ? 'PUT' : 'POST', body, token });
  if (!saved.ok) return { error: saved.error };
  const productId = id || saved.data.product?.id || saved.data.id;
  if (!productId) return { error: 'The product was saved, but we could not find it to finish. Reload the page.' };

  // If the admin didn't touch the stock box, keep the live figure: orders may have changed it.
  if (!id || stock !== Math.round(Number(form.get('stockWas')))) {
    const res = await api(`/inventory/${encodeURIComponent(productId)}`, { method: 'PUT', body: { available: stock }, token });
    if (!res.ok) return { error: 'The product was saved, but its stock was not. Edit it and set the stock again.' };
  }

  if (hasPhoto) {
    const res = await api(`/products/${encodeURIComponent(productId)}/image`, { method: 'POST', raw: await photo.arrayBuffer(), headers: { 'Content-Type': photo.type }, token });
    if (!res.ok) {
      revalidatePath('/', 'layout');
      return { error: `The product was saved, but the photo was not: ${res.error}` };
    }
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}
