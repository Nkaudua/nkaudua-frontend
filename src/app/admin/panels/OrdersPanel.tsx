'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { cn, naira } from '@/lib/format';
import { adminRequest } from '../actions';
import { Empty, Note, Tabs, input, small } from './ui';
import { list, num, str, useAdminGet, when, type Obj } from './useAdmin';

export const STATUS: Record<string, { label: string; tone: string }> = {
  pending_payment: { label: 'Awaiting payment', tone: 'bg-accent-100 text-accent-600' },
  confirmed: { label: 'Pay on delivery', tone: 'bg-[#eaf0f8] text-[#3c5f8a]' },
  paid: { label: 'Paid', tone: 'bg-brand-50 text-brand-700' },
  cancelled: { label: 'Cancelled', tone: 'bg-[#f1ede6] text-ink-2' },
  refund_due: { label: 'Refund due', tone: 'bg-red-100 text-danger' },
  refunded: { label: 'Refunded', tone: 'bg-[#f1ede6] text-ink-2' },
};
const ORDER = Object.keys(STATUS);
const METHOD = { paystack: 'Card / transfer', pay_on_delivery: 'Pay on delivery' } as Record<string, string>;

export const Pill = ({ status }: { status: string }) => (
  <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', STATUS[status]?.tone ?? 'bg-cream')}>{STATUS[status]?.label ?? status}</span>
);

/* One order: items, delivery, payment, history, and the buttons the API says are allowed. */
function OrderDetail({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data, error, expired, loading, reload } = useAdminGet<Obj>(`/admin/orders/${encodeURIComponent(id)}`);
  const [mode, setMode] = useState<'' | 'cancel' | 'refund'>('');
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  useEffect(() => dialog.current?.showModal(), []);

  const act = async (path: string, body?: unknown) => {
    setBusy(true);
    setProblem('');
    const res = await adminRequest('POST', path, body).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    setBusy(false);
    if (!res.ok) return setProblem(res.error);
    setMode('');
    setText('');
    setNote('');
    reload();
    onChanged();
  };

  const order = (data?.order ?? {}) as Obj;
  const delivery = (data?.delivery ?? {}) as Obj;
  const payment = (data?.payment ?? {}) as Obj;
  const actions = (data?.actions ?? {}) as Record<string, boolean>;
  const base = `/admin/orders/${encodeURIComponent(id)}`;
  const status = str(order, 'status');

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Order" className="m-auto max-h-[92dvh] w-[min(40rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-white p-5 text-ink shadow-lift backdrop:bg-black/50">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-all text-lg font-extrabold">#{id}</h2>
          {status && <Pill status={status} />}
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 flex-none place-items-center rounded-full hover:bg-cream"><X size={18} /></button>
      </div>
      <Note error={error} expired={expired} />
      {loading && !data && <p className="mt-4 text-muted">Loading...</p>}
      {data && (
        <div className="mt-4 space-y-5 text-sm">
          <section>
            <h3 className="mb-1 font-extrabold">Items</h3>
            {list(data.items).map((it, i) => (
              <p key={i} className="flex justify-between border-b border-dashed border-line py-1.5">
                <span>{num(it, 'quantity')} × {str(it, 'name', 'product_name') || 'Item'}</span>
                {(num(it, 'price_kobo', 'unit_price_kobo', 'priceKobo') > 0) && <b>{naira((num(it, 'price_kobo', 'unit_price_kobo', 'priceKobo') * num(it, 'quantity')) / 100)}</b>}
              </p>
            ))}
            <p className="flex justify-between pt-2 text-base font-extrabold"><span>Total</span><span>{naira(num(order, 'total_kobo') / 100)}</span></p>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 font-extrabold">Delivery</h3>
              <p>{[str(delivery, 'address'), str(delivery, 'area')].filter(Boolean).join(', ')}</p>
              {str(delivery, 'landmark') && <p className="text-muted">Landmark: {str(delivery, 'landmark')}</p>}
              {str(delivery, 'description') && <p className="text-muted">Note: {str(delivery, 'description')}</p>}
              <p className="text-muted">{str(delivery, 'phone')}</p>
              {str(delivery, 'status') && <p className="font-semibold">{str(delivery, 'status').replace(/_/g, ' ')}</p>}
            </div>
            <div>
              <h3 className="mb-1 font-extrabold">Payment</h3>
              <p>{METHOD[str(payment, 'method') || str(order, 'payment_method')] ?? (str(payment, 'method') || str(order, 'payment_method'))}</p>
              {str(payment, 'status') && <p className="text-muted">{str(payment, 'status')}</p>}
              {str(payment, 'reference') && <p className="break-all text-xs text-muted">Ref: {str(payment, 'reference')}</p>}
              {str(order, 'email', 'guest_email', 'user_email') && <p className="text-muted">{str(order, 'email', 'guest_email', 'user_email')}</p>}
            </div>
          </section>
          <section>
            <h3 className="mb-2 font-extrabold">History</h3>
            <ol className="space-y-2 border-l-2 border-line pl-4">
              {list(data.timeline).map((t, i) => (
                <li key={i}>
                  <p className="font-semibold">{str(t, 'summary', 'event')}</p>
                  <p className="text-xs text-muted">{when(str(t, 'at'))}{str(t, 'actor') && ` · ${typeof t.actor === 'string' ? t.actor : str(t.actor, 'email')}`}</p>
                </li>
              ))}
            </ol>
          </section>

          {problem && <p role="alert" className="font-semibold text-danger">{problem}</p>}
          {mode === 'cancel' && (
            <div className="rounded-[20px] bg-cream p-3.5">
              <label htmlFor="why" className="mb-1 block font-semibold">Why is it being cancelled? (the customer is emailed)</label>
              <textarea id="why" rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} className={cn(input, 'w-full')} />
              <div className="mt-2 flex gap-2">
                <button className="btn-green" disabled={busy || !text.trim()} onClick={() => act(`${base}/cancel`, { reason: text.trim() })}>{busy ? 'Cancelling...' : 'Cancel this order'}</button>
                <button className={small} onClick={() => setMode('')}>Back</button>
              </div>
            </div>
          )}
          {mode === 'refund' && (
            <div className="rounded-[20px] bg-cream p-3.5">
              <p className="mb-2 font-semibold">Only press this after you have sent the money back. The customer is emailed.</p>
              <input aria-label="Refund reference (optional)" placeholder="Refund reference (optional)" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} className={cn(input, 'mb-2 w-full')} />
              <input aria-label="Note (optional)" placeholder="Note (optional)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={cn(input, 'w-full')} />
              <div className="mt-2 flex gap-2">
                <button className="btn-green" disabled={busy} onClick={() => act(`${base}/refunded`, { ...(text.trim() && { reference: text.trim() }), ...(note.trim() && { note: note.trim() }) })}>{busy ? 'Saving...' : 'Mark refunded'}</button>
                <button className={small} onClick={() => setMode('')}>Back</button>
              </div>
            </div>
          )}
          {!mode && (
            <div className="flex flex-wrap gap-2">
              {actions.canMarkCashCollected && <button className="btn-green" disabled={busy} onClick={() => window.confirm('Has the rider brought you the cash for this order?') && act(`${base}/cash-collected`)}>Cash collected</button>}
              {actions.canMarkRefunded && <button className="btn-green" onClick={() => setMode('refund')}>Mark refunded</button>}
              {actions.canCancel && <button className="rounded-[10px] border border-danger px-5 py-[11px] font-bold text-danger hover:bg-red-50" onClick={() => setMode('cancel')}>Cancel order</button>}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

export default function OrdersPanel() {
  const [status, setStatus] = useState('');
  const [filters, setFilters] = useState({ q: '', payment: '', area: '', from: '', to: '' });
  const [applied, setApplied] = useState(filters);
  const [rows, setRows] = useState<Obj[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState({ loading: true, error: '', expired: false });
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async (more: string | null) => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    const p = new URLSearchParams({ limit: '30' });
    if (status) p.set('status', status);
    if (applied.payment) p.set('paymentMethod', applied.payment);
    if (applied.area.trim()) p.set('area', applied.area.trim().toLowerCase());
    if (applied.q.trim()) p.set('q', applied.q.trim());
    if (applied.from) p.set('from', applied.from);
    if (applied.to) p.set('to', applied.to);
    if (more) p.set('cursor', more);
    const res = await adminRequest('GET', `/admin/orders?${p}`).catch(() => ({ ok: false as const, error: 'No connection. Try again.', expired: false }));
    if (!res.ok) return setState({ loading: false, error: res.error, expired: Boolean(res.expired) });
    const d = res.data as Obj;
    setRows((r) => (more ? [...r, ...list(d.orders)] : list(d.orders)));
    setCursor(typeof d.nextCursor === 'string' ? d.nextCursor : null);
    setCounts((d.counts as Record<string, number>) ?? {});
    setState({ loading: false, error: '', expired: false });
  }, [status, applied]);

  useEffect(() => {
    load(null);
  }, [load]);

  const total = Object.values(counts).reduce((s, n) => s + n, 0);
  const tabs = [{ id: '', label: `All (${total})` }, ...ORDER.map((k) => ({ id: k, label: `${STATUS[k].label} (${counts[k] ?? 0})` }))];

  return (
    <>
      <Tabs tabs={tabs} value={status} onChange={setStatus} />
      <form
        className="mb-4 flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setApplied(filters);
        }}
      >
        <input aria-label="Search" placeholder="Email, phone or order number" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} className={cn(input, 'min-w-[220px] flex-1')} />
        <select aria-label="Payment type" value={filters.payment} onChange={(e) => setFilters({ ...filters, payment: e.target.value })} className={input}>
          <option value="">Any payment</option>
          <option value="paystack">Card / transfer</option>
          <option value="pay_on_delivery">Pay on delivery</option>
        </select>
        <input aria-label="Area" placeholder="Area" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} className={cn(input, 'w-32')} />
        <label className="text-xs text-muted">From <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={input} /></label>
        <label className="text-xs text-muted">To <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={input} /></label>
        <button className="btn-green">Search</button>
      </form>
      <Note error={state.error} expired={state.expired} />
      {!rows.length && !state.loading && !state.error ? (
        <Empty>No orders match.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((o) => (
            <li key={str(o, 'id')}>
              <button type="button" onClick={() => setOpen(str(o, 'id'))} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-[26px] bg-white p-4 text-left shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)] hover:bg-cream">
                <span className="min-w-0">
                  <b className="block truncate text-sm">#{str(o, 'id')}</b>
                  <span className="block text-sm">{str(o, 'items_summary') || `${num(o, 'item_count')} items`}</span>
                  <small className="text-muted">{[when(str(o, 'created_at')), str(o, 'area'), str(o, 'email', 'guest_email', 'user_email', 'phone')].filter(Boolean).join(' · ')}</small>
                </span>
                <span className="text-right">
                  <b className="block text-brand-800">{naira(num(o, 'total_kobo') / 100)}</b>
                  <Pill status={str(o, 'status')} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {state.loading && <p className="mt-3 text-center text-sm text-muted">Loading...</p>}
      {cursor && !state.loading && <button className={cn(small, 'mx-auto mt-4 block')} onClick={() => load(cursor)}>Load more</button>}
      {open && <OrderDetail id={open} onClose={() => setOpen(null)} onChanged={() => load(null)} />}
    </>
  );
}
