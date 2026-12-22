'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Minus, Plus, Search, X } from 'lucide-react';
import { MARKET_GROUPS, unitsFor } from '@/components/market/items';
import { priceFor } from '@/components/market/prices';
import { useRecentSearches, type ListItem } from '@/components/market/useMarketList';
import { cn, naira } from '@/lib/format';

interface Props {
  items: ListItem[];
  upsert: (name: string, patch: { qty: number; price?: number; unit?: string }) => void;
}

const ALL = MARKET_GROUPS.flatMap((g) => g.items);

/* "Basmati Rice" searched with "rice": the matching part is bold. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <b className="font-extrabold text-ink">{text.slice(at, at + query.length)}</b>
      {text.slice(at + query.length)}
    </>
  );
}

export default function MarketSearch({ items, upsert }: Props) {
  const recent = useRecentSearches();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [picked, setPicked] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  const typed = query.trim();
  const q = typed.toLowerCase();
  const names = q ? ALL.filter((n) => n.toLowerCase().includes(q)) : [];
  const custom = typed && !ALL.some((n) => n.toLowerCase() === q) ? typed : null;
  const options = custom ? [...names, custom] : names;

  useEffect(() => {
    if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const choose = (name: string) => {
    setPicked(name);
    setQuery(name);
    setOpen(false);
    setActive(-1);
  };

  const showRecent = open && !typed && !picked && recent.items.length > 0;
  const showOptions = open && !!typed && !picked && options.length > 0;

  return (
    <div ref={box} className="relative mt-4">
      <label htmlFor="market-search" className="sr-only">Search market items</label>
      <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-[1.6rem] -translate-y-1/2 text-ink" />
      <input
        id="market-search"
        role="combobox"
        aria-expanded={showOptions}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showOptions && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        maxLength={60}
        placeholder="Search rice, egusi, crayfish..."
        value={query}
        className="h-[3.2rem] w-full rounded-2xl bg-[#ececec] pl-11 pr-4 text-base font-semibold outline-none transition placeholder:font-normal placeholder:text-[#8a8d88] focus:ring-2 focus:ring-brand-500/30"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setPicked(null);
          setOpen(true);
          setActive(e.target.value.trim() ? 0 : -1);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
            if (!options.length) return;
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((a) => (a < 0 ? (step > 0 ? 0 : options.length - 1) : (a + step + options.length) % options.length));
          } else if (e.key === 'Enter' && open && options[active]) {
            e.preventDefault();
            choose(options[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
      />

      {showRecent && (
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-bold">Recent Searches</p>
            <button type="button" onClick={recent.clear} className="text-[13px] font-semibold text-brand-700 underline underline-offset-2">Clear all</button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {recent.items.map((name) => (
              <button key={name} type="button" onClick={() => choose(name)} className="rounded-xl bg-[#ececec] px-4 py-2 text-[13px] font-medium text-ink-2 active:scale-95">
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {showOptions && (
        <div
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          onMouseDown={(e) => e.preventDefault()}
          className="mt-3 max-h-[min(22rem,50dvh)] overflow-y-auto overscroll-contain rounded-xl border border-line bg-white py-2 shadow-card"
        >
          {options.map((name, index) => (
            <div
              key={name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => choose(name)}
              onMouseMove={() => setActive(index)}
              className={cn('min-h-10 cursor-pointer px-4 py-2.5 text-[14px] text-[#6b6e69]', index === active && 'bg-cream')}
            >
              {name === custom ? <>Add &ldquo;<b className="font-extrabold text-ink">{name}</b>&rdquo;</> : <Marked text={name} query={typed} />}
            </div>
          ))}
        </div>
      )}

      {picked && (
        <AddCard
          key={picked}
          name={picked}
          existing={items.find((i) => i.name.toLowerCase() === picked.toLowerCase())}
          onClose={() => {
            setPicked(null);
            setQuery('');
            setActive(-1);
          }}
          onDone={(patch) => {
            upsert(picked, patch);
            recent.remember(picked);
            setPicked(null);
            setQuery('');
            setActive(-1);
          }}
        />
      )}
    </div>
  );
}

/* The purple card: how it is measured, how many, and the price. */
function AddCard({ name, existing, onDone, onClose }: { name: string; existing?: ListItem; onClose: () => void; onDone: (patch: { qty: number; price?: number; unit: string }) => void }) {
  const units = unitsFor(name);
  const [unit, setUnit] = useState(existing?.unit && units.includes(existing.unit) ? existing.unit : units[0]);
  const [qty, setQty] = useState(existing?.qty ?? 1);
  const [price, setPrice] = useState(existing?.price ?? 0);
  const [menu, setMenu] = useState(false);
  const fixed = priceFor(name, unit); // set by the shop, so the shopper cannot change it
  const wrap = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // Pop-up behaviour: Escape closes it, and the page behind stays still.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = before;
    };
  }, [onClose]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menu]);

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-black/35 p-4 pt-[12dvh] backdrop-blur-md" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <div role="dialog" aria-modal="true" aria-label={`Add ${name}`} className="w-full max-w-sm rounded-[26px] bg-[#b980d3] p-2.5 shadow-lift">
      <div className="rounded-[22px] bg-[#6c078d] px-5 pb-5 pt-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-extrabold">{name}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-7 flex-none place-items-center rounded-full text-white/80 active:bg-white/15"><X size={17} /></button>
        </div>

        <div ref={wrap} className="relative mt-4 flex items-center justify-between gap-3">
          <span className="text-[15px] font-medium">Measurement</span>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={menu}
            aria-controls={menuId}
            aria-label={`Measurement: ${unit}`}
            onClick={() => setMenu((v) => !v)}
            className="inline-flex h-9 min-w-28 items-center justify-between gap-2 rounded-lg bg-white/15 px-3 text-sm font-bold"
          >
            {unit} <ChevronDown size={16} />
          </button>
          {menu && (
            <ul id={menuId} role="listbox" aria-label="Measurement" className="absolute right-0 top-full z-10 mt-1 w-36 rounded-xl bg-white p-1.5 text-ink shadow-lift">
              {units.map((u) => (
                <li
                  key={u}
                  role="option"
                  aria-selected={u === unit}
                  onClick={() => {
                    setUnit(u);
                    setMenu(false);
                  }}
                  className={cn('cursor-pointer border-b border-line px-3 py-2 text-sm last:border-0 hover:bg-cream', u === unit && 'font-extrabold text-brand-800')}
                >
                  {u}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[15px] font-medium">Qty.</span>
          <span className="inline-flex items-center gap-3">
            <button type="button" aria-label="Less" onClick={() => setQty((n) => Math.max(1, n - 1))} className="grid size-8 place-items-center rounded-full active:bg-white/15"><Minus size={16} /></button>
            <span className="grid min-w-7 place-items-center rounded-md bg-white px-1.5 py-0.5 text-sm font-extrabold text-ink" aria-live="polite">{qty}</span>
            <button type="button" aria-label="More" onClick={() => setQty((n) => Math.min(99, n + 1))} className="grid size-8 place-items-center rounded-full active:bg-white/15"><Plus size={16} /></button>
          </span>
        </div>

        {fixed !== undefined ? (
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-lg font-extrabold">Price</span>
            <span className="text-lg font-extrabold tabular-nums" aria-live="polite">{naira(fixed * qty)}</span>
          </div>
        ) : (
          <label className="mt-3 flex items-center justify-between gap-3">
            <span className="text-lg font-extrabold">Price</span>
            <span className="flex items-center gap-1 text-lg font-extrabold">
              ₦
              <input
                inputMode="numeric"
                aria-label={`Price for one ${unit.toLowerCase()} of ${name}`}
                placeholder="0"
                value={price ? price.toLocaleString('en-NG') : ''}
                onChange={(e) => setPrice(Math.min(10_000_000, Number(e.target.value.replace(/\D/g, ''))))}
                className="w-24 rounded-md bg-white/15 px-2 py-0.5 text-right placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </span>
          </label>
        )}
        <p className="mt-1 text-right text-[11px] text-white/70">
          {fixed !== undefined ? `${naira(fixed)} for one ${unit.toLowerCase()}` : `No set price yet. Write what you expect to pay for one ${unit.toLowerCase()}.`}
        </p>
      </div>

      <div className="flex justify-end px-1 pb-0.5 pt-2.5">
        <button type="button" onClick={() => onDone({ qty, price: fixed !== undefined ? undefined : price || undefined, unit })} className="rounded-full bg-[#fcb800] px-8 py-2 text-base font-extrabold text-ink shadow-card active:scale-95">
          {existing ? 'Update' : 'Add'}
        </button>
      </div>
    </div>
    </div>
  );
}
