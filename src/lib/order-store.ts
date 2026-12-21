import type { Order } from './orders';
import { ensureBucket, storage } from './catalog';

/* Each order is one file in a private Supabase Storage bucket. Server only. */
const ORDERS = 'orders';
const fileFor = (id: string) => `${id}.json`;

export async function writeOrder(order: Order) {
  await ensureBucket(ORDERS, false);
  const { error } = await storage()!.from(ORDERS).upload(fileFor(order.id), JSON.stringify(order), { upsert: true, contentType: 'application/json', cacheControl: '0' });
  if (error) throw error;
}

export async function readOrder(id: string): Promise<Order | null> {
  const s = storage();
  if (!s) return null;
  const { data, error } = await s.from(ORDERS).download(fileFor(id));
  return error ? null : JSON.parse(await data.text());
}

/* The newest 200 orders. */
export async function listOrders(): Promise<Order[]> {
  const s = storage();
  if (!s) throw new Error('Supabase is not set up');
  const { data, error } = await s.from(ORDERS).list('', { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) throw error;
  const orders = await Promise.all(data.filter((f) => f.name.endsWith('.json')).map((f) => readOrder(f.name.slice(0, -5))));
  return orders.filter((o): o is Order => Boolean(o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
