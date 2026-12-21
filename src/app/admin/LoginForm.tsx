'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card">
        <h1 className="text-xl font-extrabold">Admin sign in</h1>
        {configured ? (
          <>
            <label htmlFor="password" className="mb-1.5 mt-4 block text-sm font-semibold">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="field-input" />
            {state.error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{state.error}</p>}
            <button className="btn-green mt-4 w-full" disabled={pending}>{pending ? 'Signing in...' : 'Sign in'}</button>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Admin is locked until <b>ADMIN_PASSWORD</b> is set for this site.</p>
        )}
      </form>
    </div>
  );
}
