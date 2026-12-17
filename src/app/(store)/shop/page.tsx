import type { Metadata } from 'next';
import ShopView, { type SortKey } from './ShopView';
import type { CategoryId } from '@/lib/products';

export const metadata: Metadata = { title: 'Shop' };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const cat = one(sp.cat) as CategoryId | undefined;
  const sort = (one(sp.sort) as SortKey | undefined) ?? 'popular';
  const stock = one(sp.stock);
  const q = one(sp.q) ?? '';

  // key resets the client state whenever the URL query changes
  return <ShopView key={JSON.stringify(sp)} initialCategory={cat} initialSort={sort} initialStock={stock === 'in' ? 'in' : undefined} query={q} />;
}
