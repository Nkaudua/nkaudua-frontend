import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { api } from './api';

/* Sign-in is a code sent by email, for customers and admins alike. The backend's token is kept in a cookie
   the browser's scripts can't read. The email is stored beside it only to show who is signed in. */
const TOKEN = 'nk_token';
const EMAIL = 'nk_email';
const SUPER = 'nk_super';

export type LoginState = { sentTo?: string; error?: string; notice?: string };

export const getToken = async () => (await cookies()).get(TOKEN)?.value;

/* Ask the backend something only an admin may see, so a made-up cookie gets nowhere. */
export const isAdmin = cache(async () => {
  const token = await getToken();
  return Boolean(token) && (await api('/analytics/summary', { token })).ok;
});

/* The signed-in customer (or admin), or null. */
export const getUser = cache(async () => {
  const token = await getToken();
  if (!token || !(await api('/orders', { token })).ok) return null;
  return { email: (await cookies()).get(EMAIL)?.value ?? '' };
});

export async function sendCode(email: string): Promise<string | null> {
  const res = await api('/auth/start', { method: 'POST', body: { email } });
  if (res.ok) return null;
  return res.status === 429 ? `Wait ${res.retryAfter ?? 60} seconds before asking for another code.` : res.error;
}

/* Super admins are the emails in SUPER_ADMIN_EMAILS (comma separated). They must also be admins in the backend. */
const superEmails = () => (process.env.SUPER_ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
const secret = () => process.env.SUPER_ADMIN_SECRET || process.env.SUPABASE_SECRET_KEY || '';
const mark = (email: string, token: string) => createHmac('sha256', secret()).update(`${email}|${token}`).digest('hex');

/* A signed marker tied to this very session, so editing cookies in the browser cannot make anyone a super admin. */
export const isSuperAdmin = cache(async () => {
  const jar = await cookies();
  const token = jar.get(TOKEN)?.value;
  const email = (jar.get(EMAIL)?.value ?? '').toLowerCase();
  const given = jar.get(SUPER)?.value;
  if (!token || !given || !secret() || !superEmails().includes(email)) return false;
  const want = Buffer.from(mark(email, token));
  const have = Buffer.from(given);
  return want.length === have.length && timingSafeEqual(want, have) && (await isAdmin());
});

export async function signIn(email: string, code: string, adminOnly = false, asSuper = false): Promise<string | null> {
  if (asSuper) {
    if (!secret() || !superEmails().length) return 'Super admin is not set up yet.';
    if (!superEmails().includes(email.trim().toLowerCase())) return 'This email is not a super admin.';
    adminOnly = true;
  }
  const res = await api<{ token: string; user: { email?: string; role: string } }>('/auth/verify', { method: 'POST', body: { email, code } });
  if (!res.ok) return res.error;
  if (adminOnly && res.data.user.role !== 'admin') return 'This email does not have admin access.';
  const jar = await cookies();
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/', maxAge: 60 * 60 * (res.data.user.role === 'admin' ? 12 : 24 * 30) };
  jar.set(TOKEN, res.data.token, options);
  jar.set(EMAIL, res.data.user.email ?? email, options);
  if (asSuper) jar.set(SUPER, mark((res.data.user.email ?? email).toLowerCase(), res.data.token), options);
  else jar.delete(SUPER);
  return null;
}

export async function signOut() {
  const jar = await cookies();
  jar.delete(TOKEN);
  jar.delete(EMAIL);
  jar.delete(SUPER);
}
