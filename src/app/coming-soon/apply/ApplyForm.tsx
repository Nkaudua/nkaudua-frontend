'use client';

import Link from 'next/link';
import { startTransition, useActionState } from 'react';
import { applyAsAgent } from './actions';
import { INITIAL_STATE, MARKETS, YES_NO, type FormState } from './fields';
import styles from './apply.module.css';

type ErrorName = keyof FormState['errors'];

function Field({ label, name, errors, children }: { label: string; name: ErrorName; errors: FormState['errors']; children: React.ReactNode }) {
  const error = errors[name];
  return (
    <label className={styles.field} data-invalid={error ? true : undefined}>
      <span>{label} *</span>
      {children}
      {error && <small>{error}</small>}
    </label>
  );
}

/* A question answered by ticking boxes or circles */
function Choices({ label, name, errors, children }: { label: string; name: ErrorName; errors: FormState['errors']; children: React.ReactNode }) {
  return (
    <fieldset className={styles.choices}>
      <legend>{label} *</legend>
      {children}
      {errors[name] && <small className={styles.error}>{errors[name]}</small>}
    </fieldset>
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
        <Link href="/" className={styles.button}>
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
      <Field label="Full Name" name="name" errors={errors}>
        <input name="name" autoComplete="name" maxLength={100} />
      </Field>
      <Field label="WhatsApp Number" name="phone" errors={errors}>
        <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
      </Field>
      <Field label="Email Address" name="email" errors={errors}>
        <input name="email" type="email" autoComplete="email" maxLength={100} />
      </Field>
      <Field label="Where do you reside in Uyo?" name="area" errors={errors}>
        <input name="area" maxLength={100} />
      </Field>
      <Choices label="Which Uyo markets are you familiar with?" name="markets" errors={errors}>
        {MARKETS.map((market) => (
          <label key={market}>
            <input type="checkbox" name="markets" value={market} />
            {market}
          </label>
        ))}
        <label>
          Other:
          <input name="otherMarket" maxLength={100} className={styles.other} />
        </label>
      </Choices>
      {(
        [
          ['bicycle', 'Do you have a functional bicycle?'],
          ['experience', 'Do you have previous experience in market shopping, procurement, delivery or customer service?'],
        ] as const
      ).map(([name, label]) => (
        <Choices key={name} label={label} name={name} errors={errors}>
          {YES_NO.map((answer) => (
            <label key={answer}>
              <input type="radio" name={name} value={answer} />
              {answer}
            </label>
          ))}
        </Choices>
      ))}

      <Field label="Why would you like to become a NKAUDUA Market Agent?" name="reason" errors={errors}>
        <textarea name="reason" rows={3} maxLength={1000} />
      </Field>
      <Choices label="Would you be willing to provide a guarantor if shortlisted for the position?" name="guarantor" errors={errors}>
        {YES_NO.map((answer) => (
          <label key={answer}>
            <input type="radio" name="guarantor" value={answer} />
            {answer}
          </label>
        ))}
      </Choices>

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
