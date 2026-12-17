'use client';

import { useState } from 'react';
import { Check, Copy, Minus, Plus, Send, Trash2, X } from 'lucide-react';
import { useMarketList } from '@/components/market/useMarketList';
import MarketSearch from './MarketSearch';

export default function MarketListView() {
  const list = useMarketList();
  const [copied, setCopied] = useState(false);

  const text = () =>
    ['My Ñkaudua market list:', ...list.items.map((i, n) => `${n + 1}. ${i.name} x${i.qty}${i.note ? ` (${i.note})` : ''}`)].join('\n');

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section aria-label="Pick items">
        <h1 className="text-[22px] font-extrabold md:text-3xl">Market List</h1>
        <p className="mt-1 text-sm text-muted">Search for the things you need from the market. We&apos;ll keep your list ready for your market run.</p>

        <MarketSearch list={list} />
      </section>

      {/* Your list */}
      <aside aria-label="Your list" className="rounded-2xl bg-cream-2 p-4 lg:sticky lg:top-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-extrabold">Your List {list.count > 0 && <span className="text-brand-700">({list.count})</span>}</h2>
          {list.count > 0 && (
            <button type="button" onClick={list.clear} className="inline-flex items-center gap-1 text-[13px] font-semibold text-danger">
              <Trash2 size={14} /> Clear
            </button>
          )}
        </div>

        {list.count === 0 ? (
          <p className="py-8 text-center text-sm text-muted">Nothing here yet. Search for an item to add it.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2.5">
              {list.items.map((i) => (
                <li key={i.name} className="rounded-xl bg-white p-3 shadow-card">
                  <div className="flex items-center gap-2">
                    <b className="flex-1 text-sm">{i.name}</b>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line">
                      <button type="button" aria-label={`Less ${i.name}`} onClick={() => list.setQty(i.name, i.qty - 1)} className="grid size-7 place-items-center"><Minus size={14} /></button>
                      <span className="min-w-5 text-center text-sm font-bold" aria-live="polite">{i.qty}</span>
                      <button type="button" aria-label={`More ${i.name}`} onClick={() => list.setQty(i.name, i.qty + 1)} className="grid size-7 place-items-center"><Plus size={14} /></button>
                    </span>
                    <button type="button" aria-label={`Remove ${i.name}`} onClick={() => list.remove(i.name)} className="grid size-7 place-items-center text-muted hover:text-danger"><X size={16} /></button>
                  </div>
                  <input
                    aria-label={`Note for ${i.name}`}
                    className="mt-2 w-full rounded-lg bg-cream px-2.5 py-1.5 text-[13px] outline-none placeholder:text-[#9a9d98] focus:ring-2 focus:ring-brand-500/20"
                    placeholder="Note, e.g. 2 paint buckets, ripe ones"
                    value={i.note}
                    onChange={(e) => list.setNote(i.name, e.target.value)}
                  />
                </li>
              ))}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a href={`https://wa.me/?text=${encodeURIComponent(text())}`} target="_blank" rel="noopener noreferrer" className="btn-green col-span-2">
                <Send size={16} /> Send on WhatsApp
              </a>
              <button
                type="button"
                className="btn-outline col-span-2"
                onClick={async () => {
                  await navigator.clipboard?.writeText(text());
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy list'}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
