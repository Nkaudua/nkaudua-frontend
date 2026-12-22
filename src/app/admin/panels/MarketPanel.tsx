'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { MarketRow } from '@/components/market/catalog';
import { MARKET_GROUPS, unitsForGroup } from '@/components/market/items';
import { deleteMarketItem, listMarket, saveMarketItem, useBuiltInList } from '../market-actions';
import { Empty, input } from './ui';

const toInputs = (prices: Record<string, number>, units: string[]) => Object.fromEntries(units.map((u) => [u, prices[u] ? String(prices[u]) : '']));
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 8);

function Prices({ units, values, onChange, label }: { units: string[]; values: Record<string, string>; onChange: (unit: string, v: string) => void; label: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {units.map((u) => (
        <label key={u} className="block">
          <span className="mb-0.5 block text-[12px] font-semibold text-muted">{u}</span>
          <span className="flex items-center gap-1 rounded-[10px] border border-[#e6dfd3] bg-white px-2.5 focus-within:border-brand-600">
            <span className="text-sm font-bold text-muted">₦</span>
            <input inputMode="numeric" aria-label={`${label}, price for one ${u.toLowerCase()}`} placeholder="Not set" value={values[u] ? Number(values[u]).toLocaleString('en-NG') : ''} onChange={(e) => onChange(u, digits(e.target.value))} className="w-full min-w-0 bg-transparent py-2 text-sm font-semibold outline-none placeholder:font-normal" />
          </span>
        </label>
      ))}
    </div>
  );
}

function ItemRow({ row, onSaved, onDeleted, onProblem }: { row: MarketRow; onSaved: (r: MarketRow) => void; onDeleted: (name: string) => void; onProblem: (m: string) => void }) {
  const units = unitsForGroup(row.group);
  const start = toInputs(row.prices, units);
  const [values, setValues] = useState(start);
  const [busy, setBusy] = useState(false);
  const changed = units.some((u) => (values[u] ?? '') !== (start[u] ?? ''));

  return (
    <li className="rounded-[26px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <b className="text-[15px]">{row.name}</b>
        <button
          type="button"
          aria-label={`Delete ${row.name}`}
          disabled={busy}
          onClick={async () => {
            if (!window.confirm(`Delete ${row.name} from the market list?`)) return;
            setBusy(true);
            const res = await deleteMarketItem(row.name).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
            setBusy(false);
            if (res.ok) onDeleted(row.name);
            else onProblem(res.error);
          }}
          className="p-1 text-[#b3aca2] hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={17} />
        </button>
      </div>
      <Prices units={units} values={values} label={row.name} onChange={(u, v) => setValues((x) => ({ ...x, [u]: v }))} />
      {changed && (
        <button
          type="button"
          className="btn-green mt-3 h-10"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const res = await saveMarketItem({ name: row.name, group: row.group, prices: Object.fromEntries(units.map((u) => [u, Number(values[u] || 0)])) }).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
            setBusy(false);
            if (res.ok) onSaved(res.row);
            else onProblem(res.error);
          }}
        >
          {busy ? 'Saving...' : 'Save prices'}
        </button>
      )}
    </li>
  );
}

export default function MarketPanel() {
  const [rows, setRows] = useState<MarketRow[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState('');
  const [notice, setNotice] = useState('');
  const [find, setFind] = useState('');
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [group, setGroup] = useState(MARKET_GROUPS[0].id);
  const [fresh, setFresh] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await listMarket().catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    setLoading(false);
    if (!res.ok) return setProblem(res.error);
    setProblem('');
    setRows(res.rows);
    setSaved(res.saved);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const q = find.trim().toLowerCase();
  const shown = rows.filter((r) => !q || r.name.toLowerCase().includes(q));

  return (
    <>
      {problem && <p role="alert" className="mb-3 rounded-[20px] bg-accent-100 px-4 py-3 text-sm font-semibold">{problem}</p>}
      {notice && <p role="status" className="mb-3 rounded-[20px] bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">{notice}</p>}
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <>
          {!saved && !problem && (
            <div className="mb-4 rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <p className="font-bold">Your shop is using the built-in market list.</p>
              <p className="mt-1 text-sm text-muted">To add items or change prices, copy the built-in list over first. Customers keep seeing the same list while you do.</p>
              <button
                type="button"
                className="btn-green mt-3"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  const res = await useBuiltInList().catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
                  setBusy(false);
                  if (!res.ok) return setProblem(res.error);
                  setNotice('The built-in list is saved. You can edit it now.');
                  await load();
                }}
              >
                {busy ? 'Copying...' : 'Use the built-in list'}
              </button>
            </div>
          )}

          {saved && (
            <>
              <form
                className="mb-5 rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  setProblem('');
                  setNotice('');
                  const res = await saveMarketItem({ name, group, prices: Object.fromEntries(unitsForGroup(group).map((u) => [u, Number(fresh[u] || 0)])) }).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
                  setBusy(false);
                  if (!res.ok) return setProblem(res.error);
                  setRows((all) => [...all.filter((r) => r.name !== res.row.name), res.row].sort((a, b) => a.name.localeCompare(b.name)));
                  setNotice(`${res.row.name} is saved.`);
                  setName('');
                  setFresh({});
                }}
              >
                <h2 className="mb-3 text-[16px] font-extrabold">Add an item</h2>
                <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_220px]">
                  <input required maxLength={60} aria-label="Item name" placeholder="Item name, e.g. Basmati rice" value={name} onChange={(e) => setName(e.target.value)} className={input} />
                  <select aria-label="Group" value={group} onChange={(e) => setGroup(e.target.value)} className={input}>
                    {MARKET_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
                  </select>
                </div>
                <Prices units={unitsForGroup(group)} values={fresh} label="New item" onChange={(u, v) => setFresh((x) => ({ ...x, [u]: v }))} />
                <p className="mt-2 text-[12.5px] text-muted">Leave a price empty if you have not set one. Shoppers can then write what they expect to pay.</p>
                <button className="btn-green mt-3" disabled={busy}>{busy ? 'Saving...' : 'Add item'}</button>
              </form>

              <input type="search" aria-label="Find an item" placeholder="Find an item" value={find} onChange={(e) => setFind(e.target.value)} className={`${input} mb-4 w-full max-w-sm`} />
            </>
          )}

          {!shown.length ? <Empty>No items found.</Empty> : (
            MARKET_GROUPS.map((g) => {
              const items = shown.filter((r) => r.group === g.id);
              if (!items.length) return null;
              return (
                <section key={g.id} className="mb-6" aria-label={g.label}>
                  <h2 className="mb-2 text-[13px] font-bold uppercase tracking-wider text-muted">{g.label}</h2>
                  {saved ? (
                    <ul className="space-y-3">
                      {items.map((r) => (
                        <ItemRow
                          key={`${r.name}-${JSON.stringify(r.prices)}`}
                          row={r}
                          onSaved={(row) => {
                            setRows((all) => all.map((x) => (x.name === row.name ? row : x)));
                            setNotice(`${row.name} is saved.`);
                            setProblem('');
                          }}
                          onDeleted={(n) => setRows((all) => all.filter((x) => x.name !== n))}
                          onProblem={setProblem}
                        />
                      ))}
                    </ul>
                  ) : (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {items.map((r) => (
                        <li key={r.name} className="flex items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-2.5 text-sm shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
                          <span>{r.name}</span>
                          <span className="text-[12.5px] font-semibold text-muted">{Object.keys(r.prices).length ? `${Object.keys(r.prices).length} prices` : 'No prices'}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </>
      )}
    </>
  );
}
