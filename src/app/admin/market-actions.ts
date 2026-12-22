'use server';

import { revalidatePath } from 'next/cache';
import { DEFAULT_ROWS, type MarketRow } from '@/components/market/catalog';
import { MARKET_GROUPS, unitsForGroup } from '@/components/market/items';
import { getToken, isAdmin } from '@/lib/admin-auth';
import { api } from '@/lib/api';
import { fromBackend, marketDb, toBackendPrices, toRow } from '@/lib/market-load';

/* Admin-only reads and writes for the market list. The list lives in the backend (/admin/market-items). */
type Fail = { ok: false; error: string };
type Item = { id: string; name: string; group: string; prices: Record<string, number | null> };

const guard = async (): Promise<Fail | { ok: true; token: string }> => {
  if (!(await isAdmin())) return { ok: false, error: 'Your session has expired. Sign in again.' };
  return { ok: true, token: (await getToken()) ?? '' };
};

const done = () => revalidatePath('/', 'layout');
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

async function fetchItems(token: string) {
  const res = await api<{ items?: Item[] }>('/admin/market-items', { token });
  return res.ok ? { ok: true as const, items: res.data.items ?? [] } : ({ ok: false, error: res.error } as Fail);
}

export async function listMarket(): Promise<{ ok: true; rows: MarketRow[]; saved: boolean } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const res = await fetchItems(g.token);
  if (!res.ok) return res;
  const rows = res.items.map(fromBackend).filter((r): r is MarketRow => Boolean(r));
  return rows.length ? { ok: true, rows: rows.sort((a, b) => a.name.localeCompare(b.name)), saved: true } : { ok: true, rows: DEFAULT_ROWS, saved: false };
}

/* Fills an empty list: moves over what was saved in Supabase, or else the built-in list, in one call. */
export async function useBuiltInList(): Promise<{ ok: true } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const existing = await fetchItems(g.token);
  if (!existing.ok) return existing;
  if (existing.items.length) return { ok: true };

  let rows = DEFAULT_ROWS;
  const db = marketDb();
  if (db) {
    const { data } = await db.from('market_items').select('name, group_id, prices').order('name');
    if (data?.length) rows = data.map(toRow);
  }
  const items = rows.map((r) => ({ name: r.name, group: MARKET_GROUPS.find((x) => x.id === r.group)?.label ?? r.group, prices: r.prices }));
  const res = await api('/admin/market-items/import', { method: 'POST', body: { pricesIn: 'naira', items }, token: g.token });
  if (!res.ok) return { ok: false, error: res.error };
  done();
  return { ok: true };
}

export async function saveMarketItem(input: { name: string; group: string; prices: Record<string, number | null> }): Promise<{ ok: true; row: MarketRow } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const name = String(input?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (name.length < 2) return { ok: false, error: 'Enter the item name.' };
  const group = MARKET_GROUPS.find((x) => x.id === input.group);
  if (!group) return { ok: false, error: 'Choose a group.' };

  const prices: Record<string, number> = {};
  for (const unit of unitsForGroup(input.group)) {
    const v = Math.round(Number(input.prices?.[unit] ?? 0));
    if (v < 0 || v > 10_000_000) return { ok: false, error: `The ${unit.toLowerCase()} price is not valid.` };
    if (v > 0) prices[unit] = v;
  }

  const existing = await fetchItems(g.token);
  if (!existing.ok) return existing;
  const found = existing.items.find((x) => same(x.name, name));
  const body = { name: found?.name ?? name, group: group.label, prices: toBackendPrices(prices) };
  const res = found
    ? await api(`/admin/market-items/${encodeURIComponent(found.id)}`, { method: 'PATCH', body: { ...body, active: true }, token: g.token })
    : await api('/admin/market-items', { method: 'POST', body, token: g.token });
  if (!res.ok) return { ok: false, error: res.error };
  done();
  return { ok: true, row: { name: body.name, group: input.group, prices } };
}

export async function deleteMarketItem(name: string): Promise<{ ok: true } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const existing = await fetchItems(g.token);
  if (!existing.ok) return existing;
  const found = existing.items.find((x) => same(x.name, String(name)));
  if (!found) return { ok: true };
  const res = await api(`/admin/market-items/${encodeURIComponent(found.id)}`, { method: 'DELETE', token: g.token });
  if (!res.ok) return { ok: false, error: res.error };
  done();
  return { ok: true };
}
