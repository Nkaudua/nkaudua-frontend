'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import Dropdown from '@/components/Dropdown';
import ProductCard from '@/components/ProductCard';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES, MAX_PRICE, type CategoryId } from '@/lib/products';
import { cn, naira } from '@/lib/format';

export type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'rating';
type Stock = 'in' | 'out';

interface Filters {
  cats: CategoryId[];
  maxPrice: number;
  stock: Stock[];
}

interface Props {
  initialCategory?: CategoryId;
  initialSort: SortKey;
  initialStock?: Stock;
  query: string;
}

const SORTS: Record<SortKey, string> = {
  popular: 'Most Popular',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  rating: 'Top Rated',
};

function Check({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[13.5px] text-ink-2">
      <input type="checkbox" className="checkbox peer" checked={checked} onChange={onChange} />
      <span className="peer-checked:font-semibold peer-checked:text-brand-700">{children}</span>
    </label>
  );
}

export default function ShopView({ initialCategory, initialSort, initialStock, query }: Props) {
  const products = useProducts();
  const router = useRouter();
  // The slider has to reach the dearest product, or new ones would be hidden.
  const top = Math.max(MAX_PRICE, ...products.map((p) => p.price));
  const start: Filters = {
    cats: initialCategory && CATEGORIES.some((c) => c.id === initialCategory) ? [initialCategory] : [],
    maxPrice: top,
    stock: initialStock ? [initialStock] : [],
  };
  const [draft, setDraft] = useState<Filters>(start);
  const [applied, setApplied] = useState<Filters>(start);
  const [sort, setSort] = useState<SortKey>(initialSort in SORTS ? initialSort : 'popular');
  const [showFilters, setShowFilters] = useState(false);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const list = products.filter(
      (p) =>
        (!applied.cats.length || applied.cats.includes(p.category)) &&
        p.price <= applied.maxPrice &&
        (!applied.stock.length || applied.stock.includes(p.inStock ? 'in' : 'out')) &&
        (!q || p.name.toLowerCase().includes(q) || p.category.includes(q)),
    );
    const sorters: Record<SortKey, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
      popular: (a, b) => b.popularity - a.popularity,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    };
    return [...list].sort(sorters[sort]);
  }, [applied, sort, query, products]);

  const inCount = products.filter((p) => p.inStock).length;

  const chooseCategory = (id?: CategoryId) => {
    const cats = id ? [id] : [];
    setDraft((f) => ({ ...f, cats }));
    setApplied((f) => ({ ...f, cats }));
    // Keep the address in step, so a refresh or a shared link opens the same type.
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('cat', id);
    else url.searchParams.delete('cat');
    url.searchParams.set('sort', sort);
    router.replace(url.pathname + url.search, { scroll: false });
  };

  return (
    <>
      {/* Banner */}
      <section className="relative overflow-hidden rounded-b-[20px] bg-[linear-gradient(100deg,#f1e1f7,#e0bdee_55%,#c48ad9)]">
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 aspect-[126/88] bg-[url('/images/shop-banner.jpg')] bg-cover bg-right [mask-image:linear-gradient(90deg,transparent,#000_35%)] max-sm:opacity-60"
        />
        <div className="container-ff relative py-10">
          <h1 className="text-[clamp(26px,3.4vw,36px)] font-extrabold text-brand-950">Our Chicken Products</h1>
          <p className="mt-1.5 text-lg font-bold text-ink-2">Fresh, Healthy &amp; Nutritious</p>
        </div>
      </section>

      {/* Chicken types */}
      <nav aria-label="Chicken types" className="container-ff pt-5">
        <ul className="flex gap-2.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: undefined, name: 'All Chicken', image: undefined }, ...CATEGORIES].map((c) => {
            const on = c.id ? applied.cats.includes(c.id) : applied.cats.length === 0;
            return (
              <li key={c.name} className="flex-none">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseCategory(c.id)}
                  className={cn(
                    'flex h-12 items-center gap-2 whitespace-nowrap rounded-full border pr-4 text-[13.5px] font-semibold transition active:scale-[0.97]',
                    c.image ? 'pl-1.5' : 'pl-4',
                    on ? 'border-brand-800 bg-brand-800 text-white' : 'border-line bg-white text-ink-2 hover:border-brand-500',
                  )}
                >
                  {c.image && (
                    <span className="relative size-9 overflow-hidden rounded-full">
                      <Image src={c.image} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                  )}
                  {c.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="container-ff grid grid-cols-[240px_1fr] gap-[26px] pb-[50px] pt-[26px] max-[900px]:grid-cols-1">
        {/* Filters */}
        <aside
          className={cn(
            'sticky top-[150px] self-start rounded-[14px] bg-card p-5 shadow-card max-[900px]:static',
            showFilters ? 'max-[900px]:block' : 'max-[900px]:hidden',
          )}
          aria-label="Filters"
        >
          <fieldset className="mb-6">
            <legend className="mb-3 text-[14.5px] font-extrabold">Categories</legend>
            <Check checked={draft.cats.length === 0} onChange={() => setDraft({ ...draft, cats: [] })}>
              All Products ({products.length})
            </Check>
            {CATEGORIES.map((c) => (
              <Check key={c.id} checked={draft.cats.includes(c.id)} onChange={() => setDraft({ ...draft, cats: toggle(draft.cats, c.id) })}>
                {c.name} ({products.filter((p) => p.category === c.id).length})
              </Check>
            ))}
          </fieldset>

          <fieldset className="mb-6">
            <legend className="mb-3 text-[14.5px] font-extrabold">Price Range</legend>
            <p className="mb-2.5 text-[13px] text-muted">
              {naira(0)} – {naira(draft.maxPrice)}
            </p>
            <input
              type="range"
              className="range-green"
              min={1000}
              max={top}
              step={500}
              value={draft.maxPrice}
              onChange={(e) => setDraft({ ...draft, maxPrice: Number(e.target.value) })}
              aria-label="Maximum price"
            />
          </fieldset>

          <fieldset className="mb-6">
            <legend className="mb-3 text-[14.5px] font-extrabold">Availability</legend>
            <Check checked={draft.stock.includes('in')} onChange={() => setDraft({ ...draft, stock: toggle(draft.stock, 'in') })}>
              In Stock ({inCount})
            </Check>
            <Check checked={draft.stock.includes('out')} onChange={() => setDraft({ ...draft, stock: toggle(draft.stock, 'out') })}>
              Out of Stock ({products.length - inCount})
            </Check>
          </fieldset>

          <button
            type="button"
            className="btn-green w-full p-2.5 text-sm"
            onClick={() => {
              setApplied(draft);
              setShowFilters(false);
            }}
          >
            Apply Filters
          </button>
        </aside>

        {/* Results */}
        <section aria-label="Products">
          <div className="mb-[18px] flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
            <div className="flex items-center gap-3">
              <button type="button" className="btn-outline hidden px-3.5 py-2 text-sm max-[900px]:inline-flex" onClick={() => setShowFilters((v) => !v)}>
                <SlidersHorizontal size={16} /> Filters
              </button>
              <p className={cn('text-sm text-muted', !query && 'whitespace-nowrap')}>
                {query ? <>Results for “{query}”: </> : null}
                {results.length} product{results.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="ml-auto">
              <Dropdown label="Sort by" value={sort} options={SORTS} onChange={setSort} />
            </div>
          </div>

          {results.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4 max-sm:grid-cols-2 max-sm:gap-3">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} compact />
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] bg-card px-5 py-16 text-center text-muted">
              <h3 className="mb-2 text-lg font-bold text-ink">No products match your filters</h3>
              <p>
                Try widening the price range or{' '}
                <Link href="/shop" className="link-green">view all products</Link>.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
