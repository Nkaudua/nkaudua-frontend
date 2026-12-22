'use server';

import { revalidatePath } from 'next/cache';
import { DEFAULT_ROWS, type MarketRow } from '@/components/market/catalog';
import { MARKET_GROUPS, unitsForGroup } from '@/components/market/items';
import { isAdmin } from '@/lib/admin-auth';
import { marketDb, toRow } from '@/lib/market-load';

/* Admin-only reads and writes for the market list (Supabase table market_items). */
type Fail = { ok: false; error: string };

const guard = async (): Promise<Fail | { ok: true; db: NonNullable<ReturnType<typeof marketDb>> }> => {
  if (!(await isAdmin())) return { ok: false, error: 'Your session has expired. Sign in again.' };
  const db = marketDb();
  return db ? { ok: true, db } : { ok: false, error: 'Supabase is not set up. Add SUPABASE_URL and SUPABASE_SECRET_KEY in the environment variables.' };
};

const done = () => revalidatePath('/', 'layout');

export async function listMarket(): Promise<{ ok: true; rows: MarketRow[]; saved: boolean } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const { data, error } = await g.db.from('market_items').select('name, group_id, prices').order('name');
  if (error) return { ok: false, error: /market_items/.test(error.message) ? 'The market_items table is missing. Run the SQL from supabase/schema.sql in Supabase first.' : 'Could not load the market list. Try again.' };
  return data.length ? { ok: true, rows: data.map(toRow), saved: true } : { ok: true, rows: DEFAULT_ROWS, saved: false };
}

/* Copies the built-in list into the database so it can be edited. Only when the table is empty. */
export async function useBuiltInList(): Promise<{ ok: true } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const { count, error } = await g.db.from('market_items').select('name', { count: 'exact', head: true });
  if (error) return { ok: false, error: 'Could not reach the market_items table. Have you run the SQL?' };
  if (count) return { ok: true };
  const { error: e } = await g.db.from('market_items').insert(DEFAULT_ROWS.map((r) => ({ name: r.name, group_id: r.group, prices: r.prices })));
  if (e) return { ok: false, error: 'Could not save the built-in list.' };
  done();
  return { ok: true };
}

export async function saveMarketItem(input: { name: string; group: string; prices: Record<string, number | null> }): Promise<{ ok: true; row: MarketRow } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const name = String(input?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (name.length < 2) return { ok: false, error: 'Enter the item name.' };
  if (!MARKET_GROUPS.some((x) => x.id === input.group)) return { ok: false, error: 'Choose a group.' };

  const prices: Record<string, number> = {};
  for (const unit of unitsForGroup(input.group)) {
    const v = Math.round(Number(input.prices?.[unit] ?? 0));
    if (v < 0 || v > 10_000_000) return { ok: false, error: `The ${unit.toLowerCase()} price is not valid.` };
    if (v > 0) prices[unit] = v;
  }

  // Same name in different capitals is the same item: keep the spelling already saved.
  const { data: same, error: e1 } = await g.db.from('market_items').select('name').ilike('name', name.replace(/[%_\\]/g, '\\$&'));
  if (e1) return { ok: false, error: 'Could not check the list. Try again.' };
  const saveAs = same?.[0]?.name ?? name;
  const { error } = await g.db.from('market_items').upsert({ name: saveAs, group_id: input.group, prices }, { onConflict: 'name' });
  if (error) return { ok: false, error: 'Could not save. Try again.' };
  done();
  return { ok: true, row: { name: saveAs, group: input.group, prices } };
}

export async function deleteMarketItem(name: string): Promise<{ ok: true } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const { error } = await g.db.from('market_items').delete().eq('name', String(name));
  if (error) return { ok: false, error: 'Could not delete. Try again.' };
  done();
  return { ok: true };
}
