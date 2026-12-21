'use client';

import { useActionState } from 'react';
import Logo from '@/components/Logo';
import { login } from '../actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <Logo size="lg" />
        <form action={action} className="mt-6 rounded-2xl bg-white p-6 text-left shadow-card">
          <h1 className="text-xl font-extrabold">Admin sign in</h1>
          {state.sentTo ? (
            <>
              <p className="mt-1 text-sm text-muted">Enter the code we sent to <b>{state.sentTo}</b>.</p>
              <input type="hidden" name="email" value={state.sentTo} />
              <label htmlFor="code" className="mb-1.5 mt-4 block text-sm font-semibold">Code</label>
              <input id="code" name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="field-input w-full" />
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">We will email you a sign-in code.</p>
              <label htmlFor="email" className="mb-1.5 mt-4 block text-sm font-semibold">Email</label>
              <input id="email" name="email" type="email" required autoFocus autoComplete="email" className="field-input w-full" />
            </>
          )}
          {state.error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{state.error}</p>}
          <button className="btn-green mt-4 w-full" disabled={pending}>{pending ? 'Please wait...' : state.sentTo ? 'Sign in' : 'Send code'}</button>
          {state.sentTo && <a href="/admin/login" className="link-green mt-3 block text-center text-sm">Use a different email</a>}
        </form>
      </div>
    </main>
  );
}
