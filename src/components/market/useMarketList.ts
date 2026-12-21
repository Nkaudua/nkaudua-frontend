'use client';

import { useMemo, useSyncExternalStore } from 'react';

export interface ListItem {
  name: string;
  qty: number;
  note: string;
  price?: number; // naira for one, typed by the shopper
}

/* The market list lives in the browser (localStorage) and every component using it stays in sync. */
const KEY = 'nk_market_list';
const EVENT = 'nk-market-list';

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
};
const getRaw = () => localStorage.getItem(KEY) ?? '[]';

const parse = (raw: string): ListItem[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const write = (items: ListItem[]) => {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
};
const read = () => parse(getRaw());
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function useMarketList() {
  const raw = useSyncExternalStore(subscribe, getRaw, () => '[]');
  const items = useMemo(() => parse(raw), [raw]);

  return {
    items,
    count: items.length,
    has: (name: string) => items.some((i) => same(i.name, name)),
    toggle: (name: string) => {
      const cur = read();
      write(cur.some((i) => same(i.name, name)) ? cur.filter((i) => !same(i.name, name)) : [...cur, { name: name.trim(), qty: 1, note: '' }]);
    },
    add: (name: string) => {
      const clean = name.trim().slice(0, 60);
      if (clean && !read().some((i) => same(i.name, clean))) write([...read(), { name: clean, qty: 1, note: '' }]);
    },
    setQty: (name: string, qty: number) => write(read().map((i) => (same(i.name, name) ? { ...i, qty: Math.min(99, Math.max(1, qty)) } : i))),
    setPrice: (name: string, price: number) => write(read().map((i) => (same(i.name, name) ? { ...i, price: Math.min(10_000_000, Math.max(0, price)) } : i))),
    setNote: (name: string, note: string) => write(read().map((i) => (same(i.name, name) ? { ...i, note: note.slice(0, 80) } : i))),
    remove: (name: string) => write(read().filter((i) => !same(i.name, name))),
    clear: () => write([]),
  };
}
