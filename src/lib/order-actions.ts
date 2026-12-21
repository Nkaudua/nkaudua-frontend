'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { readCatalog, writeCatalog } from './catalog';
import { oneAtATime } from './lock';
import { readOrder, writeOrder } from './order-store';
import type { Order } from './orders';
import { DELIVERY_FEE } from './products';
import { takeStock } from './stock';

export async function placeOrder(input: { customer: Order['customer']; lines: { id: string; qty: number }[] }): Promise<{ id: string } | { error: string }> {
  const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const customer = {
    name: text(input.customer?.name, 80),
    phone: text(input.customer?.phone, 30),
    address: text(input.customer?.address, 200),
    notes: text(input.customer?.notes, 300),
  };
  if (!customer.name || !/^[0-9 +]{10,}$/.test(customer.phone) || !customer.address) return { error: 'Fill in your name, phone and address.' };
  if (!Array.isArray(input.lines) || input.lines.length > 50) return { error: 'Check your cart and try again.' };

  try {
    return await oneAtATime(async () => {
      const before = await readCatalog();
      const taken = takeStock(before, input.lines);
      if ('error' in taken) return taken;

      const subtotal = taken.lines.reduce((s, l) => s + l.price * l.qty, 0);
      const order: Order = {
        id: 'NK' + randomBytes(4).toString('hex').toUpperCase(), // hard to guess
        createdAt: new Date().toISOString(),
        customer,
        payment: 'online',
        lines: taken.lines,
        subtotal,
        delivery: DELIVERY_FEE,
        total: subtotal + DELIVERY_FEE,
        status: 'Pending',
      };
      await writeCatalog(taken.products);
      try {
        await writeOrder(order);
      } catch (error) {
        await writeCatalog(before); // no order, so put the stock back
        throw error;
      }
      revalidatePath('/', 'layout');
      return { id: order.id };
    });
  } catch (error) {
    console.error('Could not place order', error);
    return { error: 'We could not place your order. Please try again.' };
  }
}

/* For the public tracking page: no names, phones or addresses. */
export async function trackOrder(id: string) {
  const clean = String(id).trim().replace(/^#/, '').toUpperCase();
  if (!/^NK[0-9A-F]{8}$/.test(clean)) return null;
  const order = await readOrder(clean);
  return order && { id: order.id, createdAt: order.createdAt, total: order.total, status: order.status };
}
