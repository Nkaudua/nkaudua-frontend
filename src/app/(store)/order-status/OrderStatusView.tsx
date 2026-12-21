'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { retryPayment, trackOrder } from '@/lib/order-actions';

/* Where Paystack sends customers back to (?status=paid|pending|not_paid), and where pay-on-delivery orders land (?status=placed). */
export default function OrderStatusView({ status, orderId, signedIn }: { status: string; orderId: string; signedIn: boolean }) {
  const [paid, setPaid] = useState(false);
  const [problem, setProblem] = useState('');
  const [working, setWorking] = useState(false);
  const here = `/order-status?status=${encodeURIComponent(status)}&orderId=${encodeURIComponent(orderId)}`;

  // Bank transfer and USSD can take a while to land: look again every 10 seconds.
  useEffect(() => {
    if (status !== 'pending' || !signedIn || !orderId || paid) return;
    const timer = setInterval(async () => {
      const order = await trackOrder(orderId).catch(() => null);
      if (order && (order.status === 'paid' || order.status === 'confirmed')) setPaid(true);
    }, 10_000);
    return () => clearInterval(timer);
  }, [status, signedIn, orderId, paid]);

  const view = paid ? 'paid' : status;
  const icon = view === 'paid' || view === 'placed' ? <Check size={36} strokeWidth={3} /> : view === 'pending' ? <Clock size={34} /> : <X size={34} strokeWidth={3} />;
  const tone = view === 'paid' || view === 'placed' ? 'bg-brand-600' : view === 'pending' ? 'bg-accent-500' : 'bg-danger';

  const copy: Record<string, [string, string]> = {
    paid: ['Payment received!', 'Thank you. Your order is confirmed and we will email your receipt.'],
    placed: ['Order placed!', 'Thank you. You will pay when your order arrives.'],
    pending: ['Waiting for your payment', 'Bank transfers and USSD can take a few minutes. We will email your receipt as soon as it arrives.'],
    not_paid: ['Payment not completed', 'Your order is saved, but it has not been paid for. Unpaid orders are cancelled after 30 minutes.'],
  };
  const [title, text] = copy[view] ?? ['Order status', 'We could not tell what happened with this payment.'];

  return (
    <div className="container-ff py-14">
      <div className="panel mx-auto max-w-[560px] px-5 py-10 text-center">
        <span className={`mx-auto mb-[18px] grid size-[72px] place-items-center rounded-full text-white ${tone}`}>{icon}</span>
        <h1 className="text-[26px] font-extrabold">{title}</h1>
        <p className="mt-2 text-muted">{text}</p>
        {orderId && <p className="mt-4 inline-block max-w-full break-all rounded-[10px] bg-brand-50 px-4 py-2 text-sm font-extrabold text-brand-800">Order {orderId}</p>}

        {view === 'not_paid' && signedIn && (
          <button
            type="button"
            className="btn-orange mt-6"
            disabled={working}
            onClick={async () => {
              setWorking(true);
              setProblem('');
              const res = await retryPayment(orderId).catch(() => ({ error: 'No connection. Please try again.' }));
              if ('payUrl' in res) return window.location.assign(res.payUrl);
              setWorking(false);
              setProblem(res.error);
            }}
          >
            {working ? 'Please wait...' : 'Try again'}
          </button>
        )}
        {problem && <p role="alert" className="mt-3 font-semibold text-danger">{problem}</p>}
        {!signedIn && (view === 'not_paid' || view === 'pending') && (
          <p className="mt-5 text-sm text-muted">
            <Link href={`/login?next=${encodeURIComponent(here)}`} className="font-semibold text-brand-700">Sign in</Link> with the email you ordered with to {view === 'not_paid' ? 'try again' : 'follow this order'}.
          </p>
        )}

        <div className="mt-6 flex justify-center gap-3 max-sm:flex-col">
          {orderId && <Link href={`/track?id=${encodeURIComponent(orderId)}`} className="btn-green">Track Order</Link>}
          <Link href="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
