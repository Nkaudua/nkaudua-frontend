'use client';

import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { findOrder, type Order, type OrderStatus } from '@/lib/orders';
import { cn, naira } from '@/lib/format';

const FLOW: OrderStatus[] = ['Pending', 'Processing', 'Out for Delivery', 'Delivered'];
const LABELS: Record<OrderStatus, string> = {
  Pending: 'Order received',
  Processing: 'Being prepared',
  'Out for Delivery': 'Out for delivery',
  Delivered: 'Delivered',
};

export default function TrackView({ initialId }: { initialId: string }) {
  const [id, setId] = useState(initialId);
  const [result, setResult] = useState<Order | null | undefined>(undefined);

  const lookup = (value: string) => setResult(value.trim() ? (findOrder(value) ?? null) : undefined);

  // Orders live in localStorage, so look up only after mounting on the client.
  useEffect(() => {
    if (initialId) lookup(initialId);
  }, [initialId]);

  const reached = result ? FLOW.indexOf(result.status) : -1;

  return (
    <div className="container-ff">
      <div className="panel mx-auto mb-[70px] mt-8 max-w-[620px]">
        <h1 className="text-2xl font-extrabold">Track Your Order</h1>
        <p className="mt-1 text-sm text-muted">Enter the order number from your confirmation, for example #NK2455.</p>
        <form
          className="mt-4 flex gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            lookup(id);
          }}
        >
          <label htmlFor="order-id" className="sr-only">Order number</label>
          <input id="order-id" className="field-input flex-1" placeholder="#NK2456" value={id} onChange={(e) => setId(e.target.value)} />
          <button className="btn-green">
            <Search size={16} /> Track
          </button>
        </form>

        {result === null && <p className="mt-5 font-semibold text-danger">We couldn&apos;t find that order. Check the number and try again.</p>}

        {result && (
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-extrabold">#{result.id}</h2>
              <span className="text-sm text-muted">
                {new Date(result.createdAt).toLocaleDateString('en-NG', { dateStyle: 'medium' })} · {naira(result.total)}
              </span>
            </div>
            <ol className="mt-5">
              {FLOW.map((s, i) => {
                const done = i <= reached;
                return (
                  <li key={s} className={cn('relative flex gap-3.5 pb-5 last:pb-0', done ? 'text-ink' : 'text-muted')}>
                    {i < FLOW.length - 1 && <span aria-hidden className={cn('absolute bottom-0 left-[11px] top-[26px] w-0.5', i < reached ? 'bg-brand-600' : 'bg-[#e4ddd1]')} />}
                    <i className={cn('grid size-6 flex-none place-items-center rounded-full text-white', done ? 'bg-brand-600' : 'bg-[#efeae1]')}>
                      {done && <Check size={14} strokeWidth={3} />}
                    </i>
                    <span className={done ? 'font-semibold' : ''}>{LABELS[s]}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
