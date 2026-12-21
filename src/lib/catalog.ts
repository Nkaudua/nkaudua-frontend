import { createClient } from '@supabase/supabase-js';
import { connection } from 'next/server';
import { cache } from 'react';
import { PRODUCTS, type Product } from './products';

/* The product catalogue, saved as one file in Supabase Storage. Server only: it uses the secret key.
   Both buckets are created on the first save, so there is no SQL to run.
   Until then, the list in products.ts is used. */
const DATA = 'catalog'; // private
const PHOTOS = 'product-images'; // public
const FILE = 'products.json';

export function storage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  }).storage;
}

/* The saved catalogue. Throws if it can't be read, so a save never overwrites it with the defaults. */
export async function readCatalog(): Promise<Product[]> {
  const s = storage();
  if (!s) throw new Error('SUPABASE_URL or SUPABASE_SECRET_KEY is not set');
  const found = await s.from(DATA).list('', { search: FILE });
  if (found.error) throw found.error;
  if (!found.data.some((f) => f.name === FILE)) return PRODUCTS;
  const file = await s.from(DATA).download(FILE);
  if (file.error) throw file.error;
  return JSON.parse(await file.data.text());
}

/* For pages: fall back to the built-in list rather than break the shop. */
export const loadProducts = cache(async (): Promise<Product[]> => {
  if (!storage()) return PRODUCTS;
  await connection(); // read on each visit, not once at build time
  try {
    return await readCatalog();
  } catch (error) {
    console.error('Could not load the catalogue', error);
    return PRODUCTS;
  }
});

export async function ensureBucket(name: string, isPublic: boolean) {
  const { error } = await storage()!.createBucket(name, { public: isPublic });
  if (error && !/already exists/i.test(error.message)) throw error;
}

export async function writeCatalog(products: Product[]) {
  await ensureBucket(DATA, false);
  const { error } = await storage()!.from(DATA).upload(FILE, JSON.stringify(products), { upsert: true, contentType: 'application/json', cacheControl: '0' });
  if (error) throw error;
}

export async function uploadPhoto(name: string, photo: File) {
  await ensureBucket(PHOTOS, true);
  const bucket = storage()!.from(PHOTOS);
  const { error } = await bucket.upload(name, photo, { contentType: photo.type });
  if (error) throw error;
  return bucket.getPublicUrl(name).data.publicUrl;
}
