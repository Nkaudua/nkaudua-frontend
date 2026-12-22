import { cookies } from 'next/headers';
import { cache } from 'react';
import { api } from './api';

/* Sign-in is a code sent by email, for customers and admins alike. The backend's token is kept in a cookie
   the browser's scripts can't read. The email is stored beside it only to show who is signed in. */
const TOKEN = 'nk_token';
const EMAIL = 'nk_email';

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

/* Super admins are accounts the backend gives the role super_admin. The backend itself refuses the staff
   calls to anyone else (403), so asking it is the proof. */
export const isSuperAdmin = cache(async () => {
  const token = await getToken();
  return Boolean(token) && (await api('/admin/staff', { token })).ok;
});

export async function signIn(email: string, code: string, adminOnly = false, asSuper = false): Promise<string | null> {
  const res = await api<{ token: string; user: { email?: string; role: string } }>('/auth/verify', { method: 'POST', body: { email, code } });
  if (!res.ok) return res.error;
  const role = res.data.user.role;
  const staff = role === 'admin' || role === 'super_admin';
  if (asSuper && role !== 'super_admin') return 'This account is not a super admin.';
  if (adminOnly && !staff) return 'This email does not have admin access.';
  const jar = await cookies();
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/', maxAge: 60 * 60 * (staff ? 12 : 24 * 30) };
  jar.set(TOKEN, res.data.token, options);
  jar.set(EMAIL, res.data.user.email ?? email, options);
  return null;
}

export async function signOut() {
  const jar = await cookies();
  jar.delete(TOKEN);
  jar.delete(EMAIL);
}
