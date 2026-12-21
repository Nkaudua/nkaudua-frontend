'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import PaymentLogos from '@/components/PaymentLogos';
import { useCart } from '@/context/CartContext';
import { cn, naira } from '@/lib/format';
import { DELIVERY_FEE } from '@/lib/products';
import { placeOrder } from '@/lib/order-actions';
import type { PaymentMethod } from '@/lib/orders';

const STEPS = ['Delivery', 'Payment', 'Confirm'];

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mb-[22px] mt-1 flex items-center">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'on' : 'off';
        return (
          <Fragment key={label}>
            {i > 0 && <li aria-hidden className={cn('mx-1.5 mb-[18px] h-0.5 flex-1', n <= step ? 'bg-brand-600' : 'bg-[#e4ddd1]')} />}
            <li className={cn('flex flex-col items-center gap-1 text-[12.5px] font-semibold', state === 'off' ? 'text-muted' : 'text-brand-700')} aria-current={state === 'on' ? 'step' : undefined}>
              <i
                className={cn(
                  'grid size-[26px] place-items-center rounded-full border text-[13px] font-extrabold not-italic',
                  state === 'on' && 'border-brand-600 bg-brand-600 text-white',
                  state === 'done' && 'border-brand-600 bg-brand-100 text-brand-700',
                  state === 'off' && 'border-[#ddd6ca] bg-[#f1ede6] text-ink-2',
                )}
              >
                {state === 'done' ? <Check size={14} strokeWidth={3} /> : n}
              </i>
              {label}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

export default function CheckoutPage() {
  const { ready, lines, subtotal, clear } = useCart();
  const [form, setForm] = useState({ name: '', phone: '', address: '', notes: '' });
  const [payment, setPayment] = useState<PaymentMethod | ''>('online');
  const [placed, setPlaced] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');

  const deliveryDone = form.name.trim() && /^[0-9 +]{10,}$/.test(form.phone.trim()) && form.address.trim();
  const step = placed ? 3 : deliveryDone ? 2 : 1;
  const total = subtotal + DELIVERY_FEE;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  if (!ready) return <div className="min-h-[50vh]" />;

  if (placed) {
    return (
      <div className="container-ff py-14">
        <div className="panel mx-auto max-w-[560px] px-5 py-10 text-center">
          <Stepper step={3} />
          <span className="mx-auto mb-[18px] grid size-[72px] place-items-center rounded-full bg-brand-600 text-white shadow-[0_10px_26px_rgb(26_138_58/0.3)]">
            <Check size={36} strokeWidth={3} />
          </span>
          <h1 className="text-[26px] font-extrabold">Order placed!</h1>
          <p className="mt-2 text-muted">Thank you, {form.name.split(' ')[0]}. We&apos;ll call you shortly to confirm delivery.</p>
          <p className="mt-4 inline-block rounded-[10px] bg-brand-50 px-4 py-2 text-lg font-extrabold text-brand-800">#{placed}</p>
          <div className="mt-6 flex justify-center gap-3 max-sm:flex-col">
            <Link href={`/track?id=${placed}`} className="btn-green">Track Order</Link>
            <Link href="/shop" className="btn-outline">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="container-ff py-16 text-center">
        <h1 className="text-2xl font-extrabold">Nothing to check out yet</h1>
        <Link href="/shop" className="btn-orange mt-6">Browse Products</Link>
      </div>
    );
  }

  return (
    <form
      className="container-ff grid grid-cols-[minmax(0,1fr)_360px] items-start gap-[26px] pb-[60px] pt-8 max-[900px]:grid-cols-1"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!deliveryDone || !payment || sending) return;
        setSending(true);
        setProblem('');
        const result = await placeOrder({ customer: form, lines: lines.map(({ id, qty }) => ({ id, qty })) }).catch(() => ({ error: 'No connection. Please try again.' }));
        setSending(false);
        if ('error' in result) return setProblem(result.error);
        clear();
        setPlaced(result.id);
        window.scrollTo({ top: 0 });
      }}
    >
      <section className="panel">
        <Stepper step={step} />

        <h2 className="mb-3.5 mt-1 text-[15px] font-extrabold">Delivery Information</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 max-sm:grid-cols-1">
          <div>
            <label htmlFor="name" className="field-label">Full Name</label>
            <input id="name" className="field-input" required autoComplete="name" placeholder="John Doe" value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label htmlFor="phone" className="field-label">Phone Number</label>
            <input id="phone" type="tel" className="field-input" required autoComplete="tel" placeholder="0803 123 4567" pattern="[0-9 +]{10,}" value={form.phone} onChange={set('phone')} />
          </div>
          <div className="col-span-full">
            <label htmlFor="address" className="field-label">Delivery Address</label>
            <input id="address" className="field-input" required autoComplete="street-address" placeholder="12 Freedom Avenue, Uyo" value={form.address} onChange={set('address')} />
          </div>
          <div className="col-span-full">
            <label htmlFor="notes" className="field-label">Delivery Instructions</label>
            <textarea id="notes" rows={2} className="field-input resize-y" placeholder="Ring the bell" value={form.notes} onChange={set('notes')} />
          </div>
        </div>

        <h2 className="mb-3.5 mt-6 text-[15px] font-extrabold">Payment Method</h2>
        <div className="grid gap-2.5">
          {(
            [
              { v: 'online', title: 'Pay Online', sub: '(Card/Bank Transfer)' },
            ] as const
          ).map((o) => (
            <label
              key={o.v}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-3.5 py-[13px] text-sm transition',
                payment === o.v ? 'border-brand-600 bg-brand-50' : 'border-[#e6dfd3]',
              )}
            >
              <input type="radio" name="payment" required value={o.v} checked={payment === o.v} onChange={() => setPayment(o.v)} className="size-[17px] accent-brand-600" />
              <span>
                <b className="font-semibold">{o.title}</b>
                <small className="block text-[12.5px] text-muted">{o.sub}</small>
              </span>
              {o.v === 'online' && <PaymentLogos small className="ml-auto" />}
            </label>
          ))}
        </div>
        {payment === 'online' && (
          <p className="mt-3 rounded-lg bg-accent-100 px-3 py-2 text-[13px] text-ink-2">
            Online payment (Paystack) isn&apos;t connected yet. This demo records the order without charging a card.
          </p>
        )}

        {problem && <p role="alert" className="mt-4 font-semibold text-danger">{problem}</p>}
        <button type="submit" className="btn-orange mt-6 h-12 w-full" disabled={!deliveryDone || !payment || sending}>
          {sending ? 'Placing order...' : 'Place Order'} <ArrowRight size={16} />
        </button>
      </section>

      <aside className="panel sticky top-[150px]" aria-label="Order summary">
        <h2 className="mb-2 text-[17px] font-extrabold">Order Summary</h2>
        {lines.map(({ id, qty, product: p }) => (
          <div key={id} className="flex items-center gap-3 border-b border-dashed border-line py-2.5 text-sm">
            <span className="relative h-10 w-[46px] flex-none overflow-hidden rounded-lg">
              <Image src={p.image} alt="" fill sizes="46px" className="object-cover" />
            </span>
            <span className="flex-1">
              {p.name}
              <small className="block text-muted">
                {qty} × {naira(p.price)}
              </small>
            </span>
            <b>{naira(p.price * qty)}</b>
          </div>
        ))}
        <div className="flex justify-between pb-1 pt-3 text-[14.5px]"><span>Subtotal</span><b>{naira(subtotal)}</b></div>
        <div className="flex justify-between py-1 text-[14.5px]"><span>Delivery Fee</span><b>{naira(DELIVERY_FEE)}</b></div>
        <div className="mt-2 flex justify-between border-t border-line pt-3 text-[19px] font-extrabold"><span>Total</span><span>{naira(total)}</span></div>
      </aside>
    </form>
  );
}
