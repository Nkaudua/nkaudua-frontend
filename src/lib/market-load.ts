import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { buildCatalog, type MarketRow } from '@/components/market/catalog';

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

/* Null means "no saved list": the built-in one is used. */
export const loadMarketRows = cache(async (): Promise<MarketRow[] | null> => {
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
