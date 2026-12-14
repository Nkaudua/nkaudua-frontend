'use client';

import Link from 'next/link';
import { startTransition, useActionState } from 'react';
import { applyAsAgent } from './actions';
import { AVAILABILITY, INITIAL_STATE, TRANSPORT, type FormState } from './fields';
import styles from './apply.module.css';

function Field({ label, name, errors, children }: { label: string; name: keyof FormState['errors'] | 'about'; errors: FormState['errors']; children: React.ReactNode }) {
  const error = name === 'about' ? undefined : errors[name];
  return (
    <label className={styles.field} data-invalid={error ? true : undefined}>
      <span>{label}</span>
      {children}
      {error && <small>{error}</small>}
    </label>
  );
}

export default function ApplyForm() {
  const [state, formAction, pending] = useActionState(applyAsAgent, INITIAL_STATE);
  const { errors } = state;

  if (state.done) {
    return (
      <div role="status" className={styles.card}>
        <h2>Application received</h2>
        <p>Thank you. We will contact you on the phone number you gave.</p>
        <Link href="/coming-soon" className={styles.button}>
          Back
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      className={styles.card}
      action={formAction}
      // Submitting this way keeps what was typed if there is an error
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <Field label="Full name" name="name" errors={errors}>
        <input name="name" autoComplete="name" maxLength={100} />
      </Field>
      <Field label="Phone number (WhatsApp)" name="phone" errors={errors}>
        <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
      </Field>
      <Field label="Email (optional)" name="email" errors={errors}>
        <input name="email" type="email" autoComplete="email" maxLength={100} />
      </Field>
      <Field label="Where in Uyo do you live?" name="area" errors={errors}>
        <input name="area" maxLength={100} />
      </Field>
      <Field label="Which markets do you know well?" name="markets" errors={errors}>
        <input name="markets" maxLength={300} />
      </Field>
      <Field label="How do you get around?" name="transport" errors={errors}>
        <select name="transport" defaultValue="">
          <option value="" disabled>Choose one</option>
          {TRANSPORT.map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="When can you work?" name="availability" errors={errors}>
        <select name="availability" defaultValue="">
          <option value="" disabled>Choose one</option>
          {AVAILABILITY.map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Why do you want to be an agent? (optional)" name="about" errors={errors}>
        <textarea name="about" rows={3} maxLength={1000} />
      </Field>

      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className={styles.trap} />

      <label className={styles.consent}>
        <input name="consent" type="checkbox" />
        <span>I am 18 or older, and I agree to be contacted about this application.</span>
      </label>
      {errors.consent && <small className={styles.error}>{errors.consent}</small>}

      <p aria-live="polite" className={styles.error}>{state.message}</p>
      <button type="submit" disabled={pending} className={styles.button}>
        {pending ? 'Sending…' : 'Submit application'}
      </button>
    </form>
  );
}
