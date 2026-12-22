'use client';

import { useState } from 'react';
import { cn } from '@/lib/format';
import { adminRequest } from '../actions';
import { Empty, Note, Tile, input, small } from './ui';
import { list, num, str, useAdminGet, type Obj } from './useAdmin';

function Row({ item, fallback, onSaved }: { item: Obj; fallback: number; onSaved: () => void }) {
  const id = str(item, 'productId', 'id');
  const was = { available: num(item, 'available'), threshold: item.lowStockThreshold == null ? '' : String(item.lowStockThreshold) };
  const [available, setAvailable] = useState(String(was.available));
  const [threshold, setThreshold] = useState(was.threshold);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const changed = available !== String(was.available) || threshold !== was.threshold;

  const save = async () => {
    const body: Obj = {};
    if (available !== String(was.available)) body.available = Math.max(0, Math.round(Number(available)));
    if (threshold !== was.threshold) body.lowStockThreshold = threshold === '' ? null : Math.max(0, Math.round(Number(threshold)));
    setBusy(true);
    setProblem('');
    const res = await adminRequest('PUT', `/inventory/${encodeURIComponent(id)}`, body).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    setBusy(false);
    if (res.ok) onSaved();
    else setProblem(res.error);
  };

  return (
    <tr className="border-t border-line">
      <td className="px-4 py-2.5 font-semibold">{str(item, 'name')}{problem && <span role="alert" className="block text-xs font-semibold text-danger">{problem}</span>}</td>
      <td className="px-4 py-2.5">
        <input aria-label={`Stock of ${str(item, 'name')}`} type="number" min={0} value={available} onChange={(e) => setAvailable(e.target.value)} className={cn(input, 'w-24')} />
      </td>
      <td className="px-4 py-2.5">
        <input aria-label={`Low-stock level of ${str(item, 'name')}`} type="number" min={0} placeholder={`${fallback} (default)`} value={threshold} onChange={(e) => setThreshold(e.target.value)} className={cn(input, 'w-32')} />
      </td>
      <td className="px-4 py-2.5">
        {item.outOfStock ? <span className="font-semibold text-danger">Sold out</span> : item.isLow ? <span className="font-semibold text-accent-600">Running low</span> : <span className="text-muted">OK</span>}
      </td>
      <td className="px-4 py-2.5"><button className={small} disabled={!changed || busy} onClick={save}>{busy ? 'Saving...' : 'Save'}</button></td>
    </tr>
  );
}

export default function StockPanel() {
  const [lowOnly, setLowOnly] = useState(false);
  const { data, error, expired, loading, reload } = useAdminGet<Obj>(`/admin/inventory${lowOnly ? '?lowOnly=true' : ''}`);
  const items = list(data?.items);
  const fallback = num(data, 'defaultLowStockThreshold') || 5;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-3"><Tile label="Running low" value={String(num(data, 'lowCount'))} tone="bg-accent-100" /><Tile label="Default low level" value={String(fallback)} tone="bg-cream-2" /></div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Show only low stock</label>
      </div>
      <p className="mb-3 text-sm text-muted">You get an email when a product drops to its low level and when it sells out. Leave the level empty to use the default.</p>
      <Note error={error} expired={expired} />
      {loading && !data ? <p className="text-muted">Loading...</p> : !items.length ? <Empty>{lowOnly ? 'Nothing is running low.' : 'No products yet.'}</Empty> : (
        <div className="overflow-x-auto rounded-[26px] bg-white shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">In stock</th><th className="px-4 py-3">Low level</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr></thead>
            <tbody>{items.map((it) => <Row key={`${str(it, 'productId', 'id')}-${num(it, 'available')}-${String(it.lowStockThreshold)}`} item={it} fallback={fallback} onSaved={reload} />)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
