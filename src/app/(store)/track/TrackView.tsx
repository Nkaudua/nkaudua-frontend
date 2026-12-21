'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { trackOrder } from '@/lib/order-actions';
import { DELIVERY_LABEL, STEPS, stepsDone } from '@/lib/orders';
import { cn, naira } from '@/lib/format';

export default function TrackView({ initialId, signedIn }: { initialId: string; signedIn: boolean }) {
  const [id, setId] = useState(initialId);
  const [result, setResult] = useState<Awaited<ReturnType<typeof trackOrder>> | undefined>(undefined);

  const lookup = useCallback(async (value: string) => setResult(value.trim() ? await trackOrder(value).catch(() => null) : undefined), []);

  useEffect(() => {
    if (initialId && signedIn) lookup(initialId);
  }, [initialId, signedIn, lookup]);

  const done = result ? stepsDone(result.status, result.delivery) : 0;
  const stopped = result && (result.status === 'cancelled' || result.status === 'refund_due' || result.delivery === 'cancelled');

  return (
    <div className="container-ff">
      <div className="panel mx-auto mb-[70px] mt-8 max-w-[620px]">
        <h1 className="text-2xl font-extrabold">Track Your Order</h1>
        {!signedIn ? (
          <>
            <p className="mt-1 text-sm text-muted">Sign in with the email you ordered with to follow your delivery.</p>
            <Link href={`/login?next=${encodeURIComponent(`/track${initialId ? `?id=${initialId}` : ''}`)}`} className="btn-green mt-4">Sign in</Link>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted">Enter the order number from your confirmation, or pick one from <Link href="/account" className="font-semibold text-brand-700">your account</Link>.</p>
            <form
              className="mt-4 flex gap-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                lookup(id);
              }}
            >
              <label htmlFor="order-id" className="sr-only">Order number</label>
              <input id="order-id" className="field-input flex-1" placeholder="Order number" value={id} onChange={(e) => setId(e.target.value)} />
              <button className="btn-green">
                <Search size={16} /> Track
              </button>
            </form>
          </>
        )}

        {result === null && <p className="mt-5 font-semibold text-danger">We couldn&apos;t find that order. Check the number and try again.</p>}

        {result && (
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="break-all text-lg font-extrabold">#{result.id}</h2>
              <span className="text-sm text-muted">
                {result.createdAt && `${new Date(result.createdAt).toLocaleDateString('en-NG', { dateStyle: 'medium' })} · `}{naira(result.total)}
              </span>
            </div>
            <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800">{stopped ? result.label : result.delivery ? DELIVERY_LABEL[result.delivery] ?? result.label : result.label}</p>
            {!stopped && (
              <ol className="mt-5">
                {STEPS.map((s, i) => {
                  const reached = i < done;
                  return (
                    <li key={s} className={cn('relative flex gap-3.5 pb-5 last:pb-0', reached ? 'text-ink' : 'text-muted')}>
                      {i < STEPS.length - 1 && <span aria-hidden className={cn('absolute bottom-0 left-[11px] top-[26px] w-0.5', i < done - 1 ? 'bg-brand-600' : 'bg-[#e4ddd1]')} />}
                      <i className={cn('grid size-6 flex-none place-items-center rounded-full text-white', reached ? 'bg-brand-600' : 'bg-[#efeae1]')}>
                        {reached && <Check size={14} strokeWidth={3} />}
                      </i>
                      <span className={reached ? 'font-semibold' : ''}>{s}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
