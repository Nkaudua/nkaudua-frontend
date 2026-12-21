import { createClient } from '@supabase/supabase-js';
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

/* Supabase Storage still holds uploaded product photos (and old orders). */
const PHOTOS = 'product-images'; // public

export function storage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  }).storage;
}

export async function ensureBucket(name: string, isPublic: boolean) {
  const { error } = await storage()!.createBucket(name, { public: isPublic });
  if (error && !/already exists/i.test(error.message)) throw error;
}

export async function uploadPhoto(name: string, photo: File) {
  await ensureBucket(PHOTOS, true);
  const bucket = storage()!.from(PHOTOS);
  const { error } = await bucket.upload(name, photo, { contentType: photo.type });
  if (error) throw error;
  return bucket.getPublicUrl(name).data.publicUrl;
}
