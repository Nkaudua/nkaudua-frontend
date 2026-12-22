import { connection } from 'next/server';
import { cache } from 'react';
import { api } from './api';
import { CATEGORIES, type CategoryId, type Product } from './products';

/* Products and stock come from the backend API. Server only. */
export interface ApiProduct {
  id: string;
  name: string;
  description?: string;
  price_kobo: number;
  image_url?: string;
  active?: boolean;
  category?: string;
  unit?: string;
}

/* The API guide lists no category yet, so fall back to the product's name. */
function categoryOf(p: ApiProduct): CategoryId {
  const known = CATEGORIES.find((c) => c.id === p.category);
  if (known) return known.id;
  return CATEGORIES.find((c) => c.id !== 'processed' && p.name.toLowerCase().includes(c.id))?.id ?? 'processed';
}

/* next/image only loads hosts listed in next.config.ts; anything else gets the category photo. */
const usable = (url?: string) => Boolean(url && (url.startsWith('/images/') || /^https:\/\/([a-z0-9-]+\.)*(nkaudua\.com|supabase\.co)\//i.test(url)));

function toProduct(p: ApiProduct, available: number): Product {
  const category = categoryOf(p);
  const description = p.description ?? '';
  return {
    id: p.id,
    name: p.name,
    category,
    price: p.price_kobo / 100,
    unit: p.unit === 'kg' ? 'kg' : 'bird',
    rating: 0,
    reviews: 0,
    reviewsLabel: '0',
    popularity: 50,
    highlights: [],
    image: usable(p.image_url) ? p.image_url! : CATEGORIES.find((c) => c.id === category)!.image,
    short: description.slice(0, 160),
    description,
    stock: available,
    inStock: available > 0,
  };
}

/* Cached briefly: the API allows 300 requests a minute, and stock is one request per product. */
export const loadProducts = cache(async (): Promise<Product[]> => {
  await connection(); // read on each visit, not once at build time
  const list = await api<{ products: ApiProduct[] }>('/products', { revalidate: 30 });
  if (!list.ok) return [];
  return Promise.all(
    list.data.products
      .filter((p) => p.active !== false)
      .map(async (p) => {
        const stock = await api<{ available: number }>(`/inventory/${encodeURIComponent(p.id)}`, { revalidate: 30 });
        return toProduct(p, stock.ok ? stock.data.available : 0);
      }),
  );
});
