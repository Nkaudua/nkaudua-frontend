import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/* Temporary sign-in until the backend's admin login is ready: one shared password, ADMIN_PASSWORD.
   With none set, `next dev` lets you in and deployed sites stay locked. */
const COOKIE = 'nk_admin';
const sign = (password: string) => createHmac('sha256', password).update('nk-admin-session').digest('hex');
const equal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function isAdmin() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password && process.env.NODE_ENV === 'development') return true;
  const token = (await cookies()).get(COOKIE)?.value;
  return Boolean(password && token && equal(token, sign(password)));
}

export async function signIn(attempt: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !equal(sign(attempt), sign(password))) return false;
  (await cookies()).set(COOKIE, sign(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
