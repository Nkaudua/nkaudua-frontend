'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isAdmin, signIn, signOut } from '@/lib/admin-auth';
import { readCatalog, uploadPhoto, writeCatalog } from '@/lib/catalog';
import { oneAtATime } from '@/lib/lock';
import { readOrder, writeOrder } from '@/lib/order-store';
import { STATUSES } from '@/lib/orders';
import { CATEGORIES, type Product } from '@/lib/products';

export type AdminState = { ok?: boolean; error?: string; email?: string };

export async function login(_previous: AdminState, form: FormData): Promise<AdminState> {
  if (await signIn(String(form.get('email') ?? ''), String(form.get('password') ?? ''))) redirect('/admin');
  await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
  return { error: 'Wrong email or password.', email: String(form.get('email') ?? '') };
}

export async function logout() {
  await signOut();
  redirect('/admin/login');
}

export async function saveProduct(_previous: AdminState, form: FormData): Promise<AdminState> {
  // Server actions can be called directly, so check here as well as on the page.
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };

  const text = (key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);
  const id = text('id', 80);
  const name = text('name', 60);
  const category = CATEGORIES.find((c) => c.id === text('category', 20));
  const price = Math.round(Number(form.get('price')));
  const stock = Math.round(Number(form.get('stock')));
  if (name.length < 2) return { error: 'Enter a product name.' };
  if (!category) return { error: 'Choose a category.' };
  if (!(price > 0 && price <= 10_000_000)) return { error: 'Enter a price above 0.' };
  if (!(stock >= 0 && stock <= 1_000_000)) return { error: 'Enter the stock, 0 or more.' };

  const photo = form.get('photo');
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (photo.type !== 'image/jpeg' || photo.size > 900_000)) return { error: 'That photo could not be used. Try another one.' };

  try {
    await oneAtATime(async () => {
    const products = await readCatalog();
    const current = products.find((p) => p.id === id);
    if (id && !current) throw new Error('Product no longer exists');
    // If the admin didn't touch the stock box, keep the live figure: orders may have changed it.
    const liveStock = current && stock === Math.round(Number(form.get('stockWas'))) ? current.stock : stock;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
    const newId = current?.id ?? (products.some((p) => p.id === slug) ? `${slug}-${Date.now()}` : slug);
    const short = text('short', 160);
    const product: Product = {
      // A new product starts with no rating or reviews.
      ...(current ?? { rating: 0, reviews: 0, reviewsLabel: '0', popularity: 50, highlights: [], image: category.image }),
      id: newId,
      name,
      category: category.id,
      price,
      stock: liveStock,
      unit: form.get('unit') === 'kg' ? 'kg' : 'bird',
      inStock: liveStock > 0 && form.get('inStock') === 'on',
      short,
      description: text('description', 1000) || short,
    };
    if (hasPhoto) {
      product.image = await uploadPhoto(`${newId}-${Date.now()}.jpg`, photo);
      // The new photo replaces the old one everywhere.
      delete product.cardImage;
      delete product.shopImage;
      delete product.gallery;
    }

    await writeCatalog(current ? products.map((p) => (p.id === newId ? product : p)) : [...products, product]);
    });
  } catch (error) {
    console.error('Could not save product', error);
    return { error: 'Could not save. Check the connection and try again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function setOrderStatus(id: string, status: string): Promise<AdminState> {
  if (!(await isAdmin())) return { error: 'Your session ended. Reload the page and sign in again.' };
  const next = STATUSES.find((s) => s === status);
  const order = /^NK[0-9A-F]{8}$/.test(id) ? await readOrder(id) : null;
  if (!next || !order) return { error: 'That order could not be updated.' };
  try {
    await writeOrder({ ...order, status: next });
  } catch (error) {
    console.error('Could not update order', error);
    return { error: 'Could not save. Try again.' };
  }
  revalidatePath('/admin');
  return { ok: true };
}
