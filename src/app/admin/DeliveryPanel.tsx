'use client';

import { useCallback, useEffect, useState } from 'react';
import { DELIVERY_LABEL } from '@/lib/orders';
import { cn } from '@/lib/format';
import { adminRequest } from './actions';
import { list, str, type Obj } from './panels/useAdmin';

interface Delivery { orderId: string; status: string; address: string; area: string; phone: string }

const TABS = [
  { status: 'awaiting_dispatch', label: 'To dispatch' },
  { status: 'on_the_way', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
  { status: 'awaiting_payment', label: 'Awaiting payment' },
];

/* Paid orders waiting to go out, and what the rider needs to know. */
export default function DeliveryPanel() {
  const [tab, setTab] = useState(TABS[0].status);
  const [rows, setRows] = useState<Delivery[] | null>(null);
  const [problem, setProblem] = useState('');

  const load = useCallback(async (status: string) => {
    const res = await adminRequest('GET', `/deliveries?status=${status}`).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    if (!res.ok) {
      setProblem(res.error);
      setRows([]);
      return;
    }
    setProblem('');
    const d = res.data as Obj;
    setRows(list(d.deliveries).map((x) => ({ orderId: str(x, 'orderId', 'order_id', 'id'), status: str(x, 'status'), address: str(x, 'address'), area: str(x, 'area'), phone: str(x, 'phone') })));
  }, []);

  useEffect(() => {
    setRows(null);
    load(tab);
  }, [tab, load]);

  const move = async (orderId: string, status: string) => {
    const res = await adminRequest('POST', `/deliveries/${encodeURIComponent(orderId)}/status`, { status }).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    if (!res.ok) setProblem(res.error);
    else load(tab);
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.status} role="tab" aria-selected={tab === t.status} onClick={() => setTab(t.status)} className={cn('rounded-full border px-3.5 py-1.5 text-sm font-semibold', tab === t.status ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white')}>
            {t.label}
          </button>
        ))}
      </div>
      {problem && <p role="alert" className="mb-3 rounded-[20px] bg-accent-100 px-4 py-3 text-sm font-semibold">{problem}</p>}
      {rows === null ? (
        <p className="rounded-[26px] bg-white p-10 text-center text-muted shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">Loading...</p>
      ) : !rows.length ? (
        <p className="rounded-[26px] bg-white p-10 text-center text-muted shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((d) => (
            <li key={d.orderId} className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <span className="min-w-0">
                <b className="block break-all text-sm">#{d.orderId}</b>
                <span className="block text-sm">{[d.address, d.area].filter(Boolean).join(', ')}</span>
                <span className="block text-xs text-muted">{d.phone} · {DELIVERY_LABEL[d.status] ?? d.status}</span>
              </span>
              {d.status === 'awaiting_dispatch' || d.status === 'assigned' ? (
                <button className="btn-green" onClick={() => move(d.orderId, 'on_the_way')}>Mark on the way</button>
              ) : d.status === 'on_the_way' ? (
                <button className="btn-green" onClick={() => move(d.orderId, 'delivered')}>Mark delivered</button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
