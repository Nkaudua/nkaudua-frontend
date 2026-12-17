'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { MARKET_GROUPS } from '@/components/market/items';
import type { useMarketList } from '@/components/market/useMarketList';
import { cn } from '@/lib/format';

type List = Pick<ReturnType<typeof useMarketList>, 'has' | 'toggle' | 'add'>;

export default function MarketSearch({ list }: { list: List }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  const typed = query.trim();
  const q = typed.toLowerCase();
  const groups = MARKET_GROUPS
    .map((g) => ({ ...g, items: g.items.filter((name) => name.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length > 0);
  const names = groups.flatMap((g) => g.items);
  const custom = typed && !names.some((n) => n.toLowerCase() === q) ? typed : null;
  const options = custom ? [...names, custom] : names;

  useEffect(() => {
    if (active >= 0) document.getElementById(`market-option-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const pick = (name: string) => {
    if (name === custom) {
      list.add(name);
      setQuery('');
      setActive(-1);
    } else {
      list.toggle(name);
    }
  };

  const option = (name: string, index: number) => {
    const on = list.has(name);
    return (
      <div
        key={name}
        id={`market-option-${index}`}
        role="option"
        aria-selected={on}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => pick(name)}
        onMouseMove={() => setActive(index)}
        className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm', index === active && 'bg-cream', on ? 'font-semibold text-brand-800' : 'text-ink-2')}
      >
        <span>{name === custom ? <>Add &ldquo;<b>{name}</b>&rdquo;</> : name}</span>
        {on ? <Check size={17} strokeWidth={3} className="flex-none text-brand-700" /> : <Plus size={17} className="flex-none text-muted" />}
      </div>
    );
  };

  return (
    <div ref={box} className="relative mt-5">
      <label htmlFor="market-search" className="sr-only">Search market items</label>
      <Search size={19} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        id="market-search"
        role="combobox"
        aria-expanded={open}
        aria-controls="market-options"
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `market-option-${active}` : undefined}
        autoComplete="off"
        maxLength={60}
        placeholder="Search rice, egusi, crayfish..."
        value={query}
        className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-4 text-base outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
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
            pick(options[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
      />

      {open && (
        <div
          id="market-options"
          role="listbox"
          aria-label="Suggestions"
          aria-multiselectable
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(22rem,50dvh)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-2 shadow-lg"
        >
          {groups.map((g) => (
            <div key={g.id} role="group" aria-label={g.label}>
              <p aria-hidden className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted">{g.label}</p>
              {g.items.map((name) => option(name, names.indexOf(name)))}
            </div>
          ))}
          {custom && option(custom, names.length)}
        </div>
      )}
    </div>
  );
}
