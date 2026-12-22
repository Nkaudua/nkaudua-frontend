'use client';

import { Fragment, useActionState, useId, useState } from 'react';
import type { LoginState } from '@/lib/admin-auth';

/* Step 1: enter your email. Step 2: enter the code we sent. Used by the customer and admin sign-in pages.
   With `register`, a second button switches the wording to "create an account" (the same email code does both). */
export default function EmailCodeForm({ action, title, next, register = false, below }: { action: (previous: LoginState, form: FormData) => Promise<LoginState>; title: string; next?: string; register?: boolean; below?: React.ReactNode }) {
  const [state, run, pending] = useActionState(action, {});
  const [creating, setCreating] = useState(false);
  const formId = useId();
  const heading = register && creating ? 'Create your account' : title;
  return (
    <>
    <form id={formId} action={run} className="rounded-2xl bg-white p-5 text-left shadow-[0_2px_4px_rgb(0_0_0/0.08),0_8px_20px_rgb(0_0_0/0.1)] sm:p-6">
      <h1 className="sr-only">{heading}</h1>
      {next && <input type="hidden" name="next" value={next} />}
      {state.sentTo ? (
        <Fragment key="code-step">
          <p className="mb-3 text-center text-sm text-muted">Enter the code we sent to <b className="text-ink">{state.sentTo}</b>.</p>
          <input type="hidden" name="email" value={state.sentTo} />
          <label htmlFor="code" className="sr-only">Code</label>
          <input id="code" name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit code" className="field-input h-12 text-center text-lg tracking-[0.3em]" />
        </Fragment>
      ) : (
        <Fragment key="email-step">
          <label htmlFor="email" className="sr-only">Email</label>
          <input id="email" name="email" type="email" required autoFocus autoComplete="email" placeholder="Email address" className="field-input h-12" />
          <p className="mt-2 text-center text-[13px] text-muted">
            {register && creating ? 'We will email you a code. That is all it takes to create your account.' : 'No password needed. We will email you a sign-in code.'}
          </p>
        </Fragment>
      )}
      {state.error && <p role="alert" className="mt-2 text-center text-sm font-semibold text-danger">{state.error}</p>}
      {state.notice && !state.error && <p role="status" className="mt-2 text-center text-sm font-semibold text-brand-700">{state.notice}</p>}
      <button className="mt-3 h-12 w-full rounded-[10px] bg-brand-700 text-[17px] font-bold text-white transition hover:bg-brand-900 disabled:opacity-60" disabled={pending}>
        {pending ? 'Please wait...' : state.sentTo ? 'Sign in' : creating ? 'Send code' : 'Log In'}
      </button>
      {state.sentTo && <button type="button" onClick={() => window.location.reload()} className="mt-3 block w-full text-center text-sm font-semibold text-brand-700">Use a different email</button>}
      {register && !state.sentTo && (
        <>
          <div className="my-4 border-t border-line" />
          <button type="button" onClick={() => setCreating(!creating)} className="mx-auto block h-12 rounded-[10px] bg-[#fcb800] px-5 text-[16px] font-bold text-ink transition hover:bg-[#e3a400]">
            {creating ? 'I already have an account' : 'Create New Account'}
          </button>
        </>
      )}
    </form>
    <div className="mt-5 text-center text-sm text-ink-2">
      {state.sentTo ? (
        <>
          Did not get the code?{' '}
          <button type="submit" form={formId} name="intent" value="resend" formNoValidate disabled={pending} className="font-bold text-brand-700 disabled:opacity-60">Resend code</button>
        </>
      ) : below}
    </div>
    </>
  );
}
