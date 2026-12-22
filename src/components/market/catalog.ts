/* The market list catalogue: which items exist, which group each is in, and the fixed price for each measurement.
   Plain data and helpers, usable on the server and in the browser. */
import { CUSTOM_UNITS, MARKET_GROUPS, unitsForGroup } from './items';
import { DEFAULT_PRICES } from './prices';

export interface MarketRow {
  id?: string; // the backend's id, used when ordering
  name: string;
  group: string; // a MARKET_GROUPS id
  prices: Record<string, number>; // measurement -> naira for one
}

export interface Catalog {
  groups: { id: string; label: string; items: string[] }[];
  byName: Record<string, { id?: string; group: string; prices: Record<string, number> }>;
}

const key = (name: string) => name.trim().toLowerCase();

/* The built-in list, used until an admin saves their own. */
export const DEFAULT_ROWS: MarketRow[] = MARKET_GROUPS.flatMap((g) => g.items.map((name) => ({ name, group: g.id, prices: DEFAULT_PRICES[name] ?? {} })));

export function buildCatalog(rows: MarketRow[] | null): Catalog {
  const list = rows && rows.length ? rows : DEFAULT_ROWS;
  const groups = MARKET_GROUPS.map((g) => ({ id: g.id, label: g.label, items: list.filter((r) => r.group === g.id).map((r) => r.name) })).filter((g) => g.items.length);
  const byName: Catalog['byName'] = {};
  for (const r of list) byName[key(r.name)] = { id: r.id, group: r.group, prices: r.prices };
  return { groups, byName };
}

export const catalogId = (c: Catalog, name: string) => c.byName[key(name)]?.id;
export const catalogNames = (c: Catalog) => c.groups.flatMap((g) => g.items);
export const catalogUnits = (c: Catalog, name: string) => {
  const group = c.byName[key(name)]?.group;
  return group ? unitsForGroup(group) : CUSTOM_UNITS;
};
/* The shop's fixed price for one measurement, or undefined when none is set. */
export const catalogPrice = (c: Catalog, name: string, unit?: string): number | undefined => (unit ? c.byName[key(name)]?.prices[unit] || undefined : undefined);
/* What one costs: the fixed price, else what the shopper wrote. */
export const catalogUnitPrice = (c: Catalog, item: { name: string; unit?: string; price?: number }) => catalogPrice(c, item.name, item.unit) ?? item.price;
