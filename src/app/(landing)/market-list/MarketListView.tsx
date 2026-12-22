'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useMarketCatalog } from '@/components/market/MarketCatalog';
import { useMarketList } from '@/components/market/useMarketList';
import MarketSearch from './MarketSearch';
import { naira } from '@/lib/format';

export default function MarketListView() {
  const list = useMarketList();
  const cart = useCart();
  const { priceFor, unitPrice } = useMarketCatalog();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const total = list.items.reduce((sum, i) => sum + (unitPrice(i) ?? 0) * i.qty, 0);
  const unpriced = list.items.filter((i) => !unitPrice(i)).length;

  const text = () =>
    [
      'My Ñkaudua market list:',
      ...list.items.map((i, n) => `${n + 1}. ${i.name} x${i.qty}${i.unit ? ` ${i.unit.toLowerCase()}` : ''}${unitPrice(i) ? ` - ${naira(unitPrice(i)! * i.qty)}` : ''}${i.note ? ` (${i.note})` : ''}`),
      ...(total ? ['', `Total: ${naira(total)}${unpriced ? ` (${unpriced} not priced yet)` : ''}`] : []),
    ].join('\n');

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-[22px] font-extrabold md:text-3xl">Write Your List</h1>
      <p className="mt-1 text-sm text-muted">Write down what you&apos;re going to buy and what you expect to pay. We&apos;ll add it up.</p>

      <MarketSearch items={list.items} upsert={list.upsert} />

      {/* The list, laid out like a handwritten sheet */}
      <section aria-label="Your list" className="mt-4 overflow-clip rounded-2xl border border-line bg-card shadow-card">
        <div className="flex items-center justify-between border-b-2 border-brand-800/70 px-4 py-3">
          <h2 className="text-[17px] font-extrabold">Your List {list.count > 0 && <span className="text-brand-700">({list.count})</span>}</h2>
          {list.count > 0 && (
            <button type="button" onClick={list.clear} className="inline-flex items-center gap-1 text-[13px] font-semibold text-danger">
              <Trash2 size={14} /> Clear
            </button>
          )}
        </div>

        {list.count === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted">Your sheet is empty. Search for an item to write it down.</p>
        ) : (
          <ol>
            {list.items.map((i, n) => (
              <li key={i.name} className="flex gap-2.5 border-b border-line px-3 py-3">
                <span className="w-5 flex-none pt-0.5 text-right text-sm font-bold text-muted">{n + 1}.</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    <b className="flex-1 text-[15px] leading-snug">{i.name}</b>
                    <span className="text-[15px] font-extrabold tabular-nums">{unitPrice(i) ? naira(unitPrice(i)! * i.qty) : '—'}</span>
                    <button type="button" aria-label={`Remove ${i.name}`} onClick={() => list.remove(i.name)} className="grid size-6 flex-none place-items-center text-muted hover:text-danger"><X size={16} /></button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white">
                      <button type="button" aria-label={`Less ${i.name}`} onClick={() => list.setQty(i.name, i.qty - 1)} className="grid size-8 place-items-center"><Minus size={14} /></button>
                      <span className="min-w-5 text-center text-sm font-bold" aria-live="polite">{i.qty}{i.unit ? <span className="ml-1 text-[12px] font-semibold text-muted">{i.unit.toLowerCase()}</span> : null}</span>
                      <button type="button" aria-label={`More ${i.name}`} onClick={() => list.setQty(i.name, i.qty + 1)} className="grid size-8 place-items-center"><Plus size={14} /></button>
                    </span>
                    {priceFor(i.name, i.unit) !== undefined ? (
                      <span className="inline-flex h-9 items-center rounded-lg bg-cream px-2.5 text-sm font-semibold text-ink-2">{naira(priceFor(i.name, i.unit)!)}{i.unit ? ` per ${i.unit.toLowerCase()}` : ''}</span>
                    ) : (
                    <label className="flex h-9 items-center gap-1 rounded-lg border border-line bg-white px-2.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                      <span className="text-sm font-bold text-muted">₦</span>
                      <input
                        inputMode="numeric"
                        aria-label={`Price for one ${i.unit?.toLowerCase() ?? ''} ${i.name}`}
                        placeholder={i.unit ? `Per ${i.unit.toLowerCase()}` : 'Price each'}
                        value={i.price ? i.price.toLocaleString('en-NG') : ''}
                        onChange={(e) => list.setPrice(i.name, Number(e.target.value.replace(/\D/g, '')))}
                        className="w-24 bg-transparent text-base font-semibold outline-none placeholder:text-[13px] placeholder:font-normal placeholder:text-[#9a9d98]"
                      />
                    </label>
                    )}
                  </div>

                  <input
                    aria-label={`Note for ${i.name}`}
                    className="mt-1.5 w-full border-b border-dashed border-line bg-transparent py-1 text-[13px] outline-none placeholder:text-[#9a9d98] focus:border-brand-500"
                    placeholder="Note, e.g. 2 paint buckets, ripe ones"
                    value={i.note}
                    onChange={(e) => list.setNote(i.name, e.target.value)}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {list.count > 0 && (
        <>
          {/* Sits under the list in one place, so it never slides over the items */}
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-brand-900 px-4 py-3 text-white shadow-lift">
            <div>
              <p className="text-sm font-semibold">Total</p>
              {unpriced > 0 && <p className="text-[12px] text-white/70">{unpriced} item{unpriced === 1 ? '' : 's'} without a price</p>}
            </div>
            <p className="text-2xl font-extrabold tabular-nums" aria-live="polite">{naira(total)}</p>
          </div>

          <div className="mt-3 grid gap-2.5">
            <button
              type="button"
              className="btn-green"
              onClick={() => {
                const n = list.items.length;
                cart.addMarket(list.items.map((i) => ({ name: i.name, unit: i.unit, qty: i.qty, price: i.price, note: i.note || undefined })));
                list.clear();
                cart.notify(`${n} item${n === 1 ? '' : 's'} added to your cart`);
                router.push('/cart');
              }}
            >
              <ShoppingCart size={16} /> Add to cart
            </button>
            <button
              type="button"
              className="btn-outline"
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
    </div>
  );
}
