'use server';

import { redirect } from 'next/navigation';
import { sendCode, signIn, signOut, type LoginState } from '@/lib/admin-auth';

export async function customerLogin(previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const code = String(form.get('code') ?? '').trim();
  if (!previous.sentTo) {
    const error = await sendCode(email);
    return error ? { error } : { sentTo: email };
  }
  const error = await signIn(email, code);
  if (error) return { sentTo: email, error };
  // Only go to a page on this site.
  const next = String(form.get('next') ?? '');
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/account');
}

export async function customerLogout() {
  await signOut();
  redirect('/');
}
