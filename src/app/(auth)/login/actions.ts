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
  if (form.get('intent') === 'resend') {
    const error = await sendCode(email);
    return error ? { sentTo: email, error } : { sentTo: email, notice: 'We sent you a new code.' };
  }
  const error = await signIn(email, code);
  if (error) return { sentTo: email, error };
  // Only go to a page on this site.
  const next = String(form.get('next') ?? '');
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/');
}

export async function customerLogout() {
  await signOut();
  redirect('/');
}
