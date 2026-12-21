import { cookies } from 'next/headers';
import { cache } from 'react';
import { api } from './api';

/* Sign-in is a code sent by email. The backend's token is kept in a cookie the browser's scripts can't read. */
const COOKIE = 'nk_token';

export const getToken = async () => (await cookies()).get(COOKIE)?.value;

/* Ask the backend something only an admin may see, so a made-up cookie gets nowhere. */
export const isAdmin = cache(async () => {
  const token = await getToken();
  return Boolean(token) && (await api('/analytics/summary', { token })).ok;
});

export async function sendCode(email: string): Promise<string | null> {
  const res = await api('/auth/start', { method: 'POST', body: { email } });
  if (res.ok) return null;
  return res.status === 429 ? `Wait ${res.retryAfter ?? 60} seconds before asking for another code.` : res.error;
}

export async function signIn(email: string, code: string): Promise<string | null> {
  const res = await api<{ token: string; user: { role: string } }>('/auth/verify', { method: 'POST', body: { email, code } });
  if (!res.ok) return res.error;
  if (res.data.user.role !== 'admin') return 'This email does not have admin access.';
  (await cookies()).set(COOKIE, res.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return null;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
