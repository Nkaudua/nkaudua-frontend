'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import PaymentLogos from '@/components/PaymentLogos';
import { useMarketCatalog } from '@/components/market/MarketCatalog';
import { MARKET_SERVICE_FEE } from '@/components/market/prices';
import { useCart } from '@/context/CartContext';
import { cn, naira } from '@/lib/format';
import { placeOrder, quoteOrder, type CheckoutInput, type Quote } from '@/lib/order-actions';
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

export default function CheckoutView({ signedInAs }: { signedInAs: string | null }) {
  const router = useRouter();
  const { ready, lines, subtotal, market, marketTotal, clear } = useCart();
  const { priceFor, idFor } = useMarketCatalog();
  const unpriced = market.filter((m) => !m.unit || priceFor(m.name, m.unit) === undefined);
  const [form, setForm] = useState({ name: '', email: '', phone: '', area: '', address: '', landmark: '', notes: '' });
  const [payment, setPayment] = useState<PaymentMethod | ''>('paystack');
  // One key per checkout attempt: a double click or retry of the same order must not charge twice.
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');

  const deliveryDone = form.name.trim() && (signedInAs || /^\S+@\S+\.\S+$/.test(form.email.trim())) && /^(0|\+234)\d{10}$/.test(form.phone.replace(/\s+/g, '')) && form.address.trim() && form.area.trim();
  const step = deliveryDone ? 2 : 1;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  // The server's own total for market carts, once the delivery details are filled in.
  const [quote, setQuote] = useState<Quote | null>(null);
  const cartKey = JSON.stringify([lines.map((l) => [l.id, l.qty]), market.map((m) => [m.name, m.unit, m.qty]), payment, form.phone, form.address, form.area, signedInAs ? '' : form.email]);
  useEffect(() => {
    setQuote(null);
    if (!market.length || !deliveryDone || !payment || unpriced.length) return;
    let live = true;
    quoteOrder({
      method: payment,
      email: signedInAs ? undefined : form.email,
      delivery: { phone: form.phone, address: form.address, area: form.area },
      items: lines.map(({ id, qty }) => ({ productId: id, quantity: qty })),
      marketItems: market.map((m) => ({ itemId: idFor(m.name), name: m.name, unit: m.unit ?? '', quantity: Math.min(100, m.qty) })),
    }).then((q) => live && setQuote(q)).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey]);

  if (!ready) return <div className="min-h-[50vh]" />;

  if (!lines.length && !market.length) {
    return (
      <div className="container-ff py-16 text-center">
        <h1 className="text-2xl font-extrabold">Nothing to check out yet</h1>
        <Link href="/shop" className="btn-orange mt-6">Browse Products</Link>
      </div>
    );
  }

  if (unpriced.length) {
    return (
      <div className="container-ff py-16 text-center">
        <h1 className="text-2xl font-extrabold">Some market items have no set price</h1>
        <p className="mx-auto mt-2 max-w-md text-muted">We can only order items with a set price and measurement. Remove or re-add these from your market list: {unpriced.map((m) => m.name).join(', ')}.</p>
        <Link href="/cart" className="btn-orange mt-6">Back to cart</Link>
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
        const input: Omit<CheckoutInput, 'key'> = {
          method: payment,
          email: signedInAs ? undefined : form.email,
          delivery: { phone: form.phone, address: form.address, area: form.area, landmark: form.landmark, description: [form.name && `Name: ${form.name}`, form.notes].filter(Boolean).join('. ') },
          items: lines.map(({ id, qty }) => ({ productId: id, quantity: qty })),
          marketItems: market.map((m) => ({ itemId: idFor(m.name), name: m.name, unit: m.unit ?? '', quantity: Math.min(100, m.qty) })),
        };
        const fingerprint = JSON.stringify(input);
        if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: crypto.randomUUID() };
        const result = await placeOrder({ ...input, key: attempt.current.key }).catch(() => ({ error: 'No connection. Please try again.', newKey: false }));
        setSending(false);
        if ('error' in result) {
          if (result.newKey) attempt.current = null;
          return setProblem(result.error);
        }
        clear();
        // Card: on to Paystack. Pay on delivery: straight to the confirmation page.
        if (result.payUrl) window.location.assign(result.payUrl);
        else router.push(`/order-status?status=${payment === 'pay_on_delivery' ? 'placed' : 'not_paid'}&orderId=${encodeURIComponent(result.orderId)}`);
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
            <input id="phone" type="tel" className="field-input" required autoComplete="tel" placeholder="0803 123 4567" pattern="(0|\+234)[0-9 ]{10,14}" value={form.phone} onChange={set('phone')} />
          </div>
          {signedInAs ? (
            <p className="col-span-full text-sm text-muted">Ordering as <b className="text-ink">{signedInAs}</b></p>
          ) : (
            <div className="col-span-full">
              <label htmlFor="email" className="field-label">Email (for your receipt)</label>
              <input id="email" type="email" className="field-input" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
              <small className="mt-1 block text-[12.5px] text-muted">Or <Link href="/login?next=/checkout" className="font-semibold text-brand-700">sign in</Link> to follow your orders.</small>
            </div>
          )}
          <div>
            <label htmlFor="area" className="field-label">Area</label>
            <input id="area" className="field-input" required placeholder="Ikot Ekpene Road" maxLength={100} value={form.area} onChange={set('area')} />
          </div>
          <div>
            <label htmlFor="landmark" className="field-label">Landmark (optional)</label>
            <input id="landmark" className="field-input" placeholder="Opposite the market" maxLength={200} value={form.landmark} onChange={set('landmark')} />
          </div>
          <div className="col-span-full">
            <label htmlFor="address" className="field-label">Delivery Address</label>
            <input id="address" className="field-input" required autoComplete="street-address" placeholder="12 Freedom Avenue, Uyo" maxLength={300} value={form.address} onChange={set('address')} />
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
              { v: 'paystack', title: 'Pay Online', sub: '(Card, Bank Transfer, USSD)' },
              { v: 'pay_on_delivery', title: 'Pay on Delivery', sub: '(Cash or transfer when it arrives)' },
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
              {o.v === 'paystack' && <PaymentLogos small className="ml-auto" />}
            </label>
          ))}
        </div>
        {payment === 'paystack' && <p className="mt-3 text-[13px] text-muted">You will be taken to Paystack to pay. Unpaid card orders are cancelled after 30 minutes.</p>}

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
        {market.length > 0 && (
          <div className="border-b border-dashed border-line py-2.5 text-sm">
            <div className="flex justify-between gap-3"><span className="font-semibold">Market list</span><b>{naira(quote ? quote.marketKobo / 100 : marketTotal)}</b></div>
            <p className="mt-0.5 text-[13px] text-muted">{market.map((m) => `${m.qty} ${m.unit ? `${m.unit.toLowerCase()} ` : ''}${m.name}`).join(', ')}</p>
          </div>
        )}
        {market.length > 0 && <div className="flex justify-between border-b border-dashed border-line py-2.5 text-sm"><span className="font-semibold">Service fee</span><b>{naira(quote ? quote.serviceKobo / 100 : MARKET_SERVICE_FEE)}</b></div>}
        {quote && quote.deliveryKobo > 0 && <div className="flex justify-between border-b border-dashed border-line py-2.5 text-sm"><span className="font-semibold">Delivery</span><b>{naira(quote.deliveryKobo / 100)}</b></div>}
        <div className="flex justify-between border-t border-line pt-3 text-[19px] font-extrabold"><span>Total</span><span>{naira(quote ? quote.totalKobo / 100 : subtotal + marketTotal + (market.length ? MARKET_SERVICE_FEE : 0))}</span></div>
        <p className="mt-2 text-[13px] text-muted">The final total is confirmed when you place your order.</p>
      </aside>
    </form>
  );
}
