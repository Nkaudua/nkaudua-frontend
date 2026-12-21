'use client';

import { useActionState, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Logo from '@/components/Logo';
import { login } from '../actions';

export default function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  const [show, setShow] = useState(false);
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <Logo size="lg" />
        <form action={action} className="mt-6 rounded-2xl bg-white p-6 text-left shadow-card">
          <h1 className="text-xl font-extrabold">Admin sign in</h1>
          {configured ? (
            <>
              <p className="mt-1 text-sm text-muted">Manage products, stock and orders.</p>
              <label htmlFor="email" className="mb-1.5 mt-4 block text-sm font-semibold">Email</label>
              <input key={state.email} id="email" name="email" type="email" required autoFocus autoComplete="username" defaultValue={state.email} className="field-input w-full" />
              <label htmlFor="password" className="mb-1.5 mt-4 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input id="password" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className="field-input w-full pr-12" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {state.error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{state.error}</p>}
              <button className="btn-green mt-4 w-full" disabled={pending}>{pending ? 'Signing in...' : 'Sign in'}</button>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Admin is locked until <b>ADMIN_EMAIL</b> and <b>ADMIN_PASSWORD</b> are set for this site.</p>
          )}
        </form>
      </div>
    </main>
  );
}
