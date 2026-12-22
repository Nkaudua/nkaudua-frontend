'use client';

import { createContext, useContext, useMemo } from 'react';
import { buildCatalog, catalogId, catalogNames, catalogPrice, catalogUnitPrice, catalogUnits, type Catalog } from './catalog';

const Ctx = createContext<Catalog>(buildCatalog(null));

export function MarketCatalogProvider({ catalog, children }: { catalog: Catalog; children: React.ReactNode }) {
  return <Ctx.Provider value={catalog}>{children}</Ctx.Provider>;
}

export function useMarketCatalog() {
  const c = useContext(Ctx);
  return useMemo(
    () => ({
      groups: c.groups,
      names: catalogNames(c),
      unitsFor: (name: string) => catalogUnits(c, name),
      idFor: (name: string) => catalogId(c, name),
      priceFor: (name: string, unit?: string) => catalogPrice(c, name, unit),
      unitPrice: (item: { name: string; unit?: string; price?: number }) => catalogUnitPrice(c, item),
    }),
    [c],
  );
}
