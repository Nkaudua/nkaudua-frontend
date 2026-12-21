import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/* Temporary sign-in until the backend's admin login is ready: one shared account, ADMIN_EMAIL and ADMIN_PASSWORD.
   With no password set, `next dev` lets you in and deployed sites stay locked. */
const COOKIE = 'nk_admin';
const sign = (password: string) => createHmac('sha256', password).update('nk-admin-session').digest('hex');
const equal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const adminEmail = () => (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
export const adminConfigured = () => Boolean(adminEmail() && process.env.ADMIN_PASSWORD);
// The session is tied to both, so changing either one signs everyone out.
const session = () => sign(`${adminEmail()}\n${process.env.ADMIN_PASSWORD}`);

export async function isAdmin() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password && process.env.NODE_ENV === 'development') return true;
  const token = (await cookies()).get(COOKIE)?.value;
  return Boolean(adminConfigured() && token && equal(token, session()));
}

export async function signIn(email: string, attempt: string) {
  if (!adminConfigured()) return false;
  if (!equal(sign(`${email.trim().toLowerCase()}\n${attempt}`), session())) return false;
  (await cookies()).set(COOKIE, session(), {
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
