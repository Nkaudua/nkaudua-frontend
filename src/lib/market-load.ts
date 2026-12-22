import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { buildCatalog, type MarketRow } from '@/components/market/catalog';
import { MARKET_GROUPS } from '@/components/market/items';
import { api } from '@/lib/api';

/* The market list lives in the market_items table in Supabase (see supabase/schema.sql). Server only. */
export function marketDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store', signal: AbortSignal.timeout(4000) }) },
  });
}

export const toRow = (r: { name: string; group_id: string; prices: unknown }): MarketRow => {
  const prices: Record<string, number> = {};
  if (r.prices && typeof r.prices === 'object') for (const [unit, v] of Object.entries(r.prices)) if (Number(v) > 0) prices[unit] = Math.round(Number(v));
  return { name: String(r.name), group: String(r.group_id), prices };
};

/* Backend items: prices in kobo, group by its name. Returns null for anything that does not fit. */
export const fromBackend = (x: unknown): MarketRow | null => {
  const o = x as { id?: unknown; name?: unknown; group?: unknown; prices?: unknown; active?: unknown } | null;
  if (!o || typeof o.name !== 'string' || o.active === false) return null;
  const group = MARKET_GROUPS.find((g) => g.id === o.group || g.label.toLowerCase() === String(o.group).toLowerCase());
  if (!group) return null;
  const prices: Record<string, number> = {};
  if (o.prices && typeof o.prices === 'object') for (const [unit, v] of Object.entries(o.prices)) if (Number(v) > 0) prices[unit] = Math.round(Number(v) / 100);
  return { id: typeof o.id === 'string' ? o.id : undefined, name: o.name, group: group.id, prices };
};

/* Naira per measurement -> kobo for the backend. */
export const toBackendPrices = (prices: Record<string, number>) => Object.fromEntries(Object.entries(prices).map(([u, v]) => [u, Math.round(v * 100)]));

/* Null means "no saved list": the built-in one is used. The backend list comes first; Supabase is the old fallback. */
export const loadMarketRows = cache(async (): Promise<MarketRow[] | null> => {
  const res = await api<{ items?: unknown[] }>('/market-items', { revalidate: 60 });
  if (res.ok) {
    const rows = (res.data.items ?? []).map(fromBackend).filter((r): r is MarketRow => Boolean(r));
    if (rows.length) return rows;
  }
  const db = marketDb();
  if (!db) return null;
  try {
    const { data, error } = await db.from('market_items').select('name, group_id, prices').order('name');
    return error || !data?.length ? null : data.map(toRow);
  } catch {
    return null;
  }
});

export const loadMarketCatalog = cache(async () => buildCatalog(await loadMarketRows()));
