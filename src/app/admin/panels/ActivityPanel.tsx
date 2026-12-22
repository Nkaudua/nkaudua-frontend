'use client';

import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/format';
import { adminRequest } from '../actions';
import { Empty, Note, input, small } from './ui';
import { list, str, when, type Obj } from './useAdmin';

export default function ActivityPanel() {
  const [filters, setFilters] = useState({ actor: '', action: '', from: '', to: '' });
  const [applied, setApplied] = useState(filters);
  const [rows, setRows] = useState<Obj[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState({ loading: true, error: '', expired: false });

  const load = useCallback(async (more: string | null) => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    const p = new URLSearchParams({ limit: '50' });
    for (const [k, v] of Object.entries(applied)) if (v.trim()) p.set(k, v.trim());
    if (more) p.set('cursor', more);
    const res = await adminRequest('GET', `/admin/audit?${p}`).catch(() => ({ ok: false as const, error: 'No connection. Try again.', expired: false }));
    if (!res.ok) return setState({ loading: false, error: res.error, expired: Boolean(res.expired) });
    const d = res.data as Obj;
    setRows((r) => (more ? [...r, ...list(d.entries)] : list(d.entries)));
    setCursor(typeof d.nextCursor === 'string' ? d.nextCursor : null);
    setState({ loading: false, error: '', expired: false });
  }, [applied]);

  useEffect(() => {
    load(null);
  }, [load]);

  return (
    <>
      <form className="mb-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(filters); }}>
        <input aria-label="Who (email)" placeholder="Who (email)" value={filters.actor} onChange={(e) => setFilters({ ...filters, actor: e.target.value })} className={cn(input, 'min-w-[200px] flex-1')} />
        <select aria-label="What" value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} className={input}>
          <option value="">Everything</option>
          <option value="order.">Orders</option>
          <option value="product.">Products</option>
          <option value="inventory.">Stock</option>
          <option value="staff.">Staff</option>
        </select>
        <label className="text-xs text-muted">From <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={input} /></label>
        <label className="text-xs text-muted">To <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={input} /></label>
        <button className="btn-green">Filter</button>
      </form>
      <Note error={state.error} expired={state.expired} />
      {!rows.length && !state.loading && !state.error ? <Empty>Nothing recorded for that filter.</Empty> : (
        <ul className="space-y-2">
          {rows.map((e, i) => (
            <li key={i} className="rounded-[26px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <p className="text-sm font-semibold">{str(e, 'summary') || `${str(e.actor, 'email')} ${str(e, 'action')}`}</p>
              <p className="mt-0.5 text-xs text-muted">{when(str(e, 'at'))} · {str(e, 'action')}</p>
            </li>
          ))}
        </ul>
      )}
      {state.loading && <p className="mt-3 text-center text-sm text-muted">Loading...</p>}
      {cursor && !state.loading && <button className={cn(small, 'mx-auto mt-4 block')} onClick={() => load(cursor)}>Load more</button>}
    </>
  );
}
