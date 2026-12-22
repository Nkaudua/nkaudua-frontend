import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Bell, Check, Clock, Truck, X } from 'lucide-react';
import { getUser } from '@/lib/admin-auth';
import { fetchMyOrders, fetchOrder } from '@/lib/order-data';
import { naira } from '@/lib/format';
import type { ApiOrder, OrderView } from '@/lib/orders';
import CopyNumber from './CopyNumber';

export const metadata: Metadata = { title: 'Notifications', robots: { index: false } };

type Tone = 'good' | 'wait' | 'bad';
interface Note {
  id: string; // the tracking number is the order number
  title: string;
  text: string;
  tone: Tone;
  icon: 'check' | 'clock' | 'truck' | 'x';
  total: number;
  code?: string;
  date?: string;
}

/* One update per order, written from where the order is now. */
function describe(o: OrderView): Pick<Note, 'title' | 'text' | 'tone' | 'icon'> {
  if (o.delivery === 'delivered') return { title: 'Your order was delivered', text: 'Thank you for shopping with Ñkaudua. We hope you enjoy it!', tone: 'good', icon: 'check' };
  if (o.delivery === 'on_the_way') return { title: 'Your order is on the way', text: 'Our rider has left with your order. Please keep your phone close.', tone: 'good', icon: 'truck' };
  if (o.status === 'cancelled' || o.delivery === 'cancelled') return { title: 'Your order was cancelled', text: 'This order was not paid in time. You can place it again any time.', tone: 'bad', icon: 'x' };
  if (o.status === 'refund_due') return { title: 'Your refund is coming', text: 'We received your payment after the order was cancelled, so it will be refunded.', tone: 'wait', icon: 'clock' };
  if (o.status === 'pending_payment') return { title: 'Waiting for your payment', text: 'Complete your payment within 30 minutes or the order is cancelled.', tone: 'wait', icon: 'clock' };
  if (o.delivery === 'awaiting_dispatch' || o.delivery === 'assigned') return { title: 'We are preparing your order', text: 'Your order is confirmed and being packed for delivery.', tone: 'good', icon: 'check' };
  return { title: 'Your order is confirmed', text: 'Thank you! We will let you know when it is on the way.', tone: 'good', icon: 'check' };
}

const fromList = (o: ApiOrder): OrderView => ({ id: o.id, code: o.code ?? undefined, status: o.status, label: o.status, total: o.total_kobo / 100, createdAt: o.created_at, delivery: null });

const ICONS = { check: Check, clock: Clock, truck: Truck, x: X };
const TONES: Record<Tone, string> = { good: 'bg-brand-600', wait: 'bg-accent-500', bad: 'bg-danger' };

export default async function NotificationsPage() {
  const user = await getUser();
  if (!user) redirect('/login');

  const orders = await fetchMyOrders();
  const recent = (orders ?? [])
    .slice()
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
    .slice(0, 8);
  // Look up each order's delivery as well; if one fails, fall back to what the list already says.
  const views = await Promise.all(recent.map(async (o) => (await fetchOrder(o.id).catch(() => null)) ?? fromList(o)));
  const notes: Note[] = views.map((o) => ({ id: o.id, code: o.code, total: o.total, date: o.createdAt, ...describe(o) }));

  return (
    <div className="container-ff py-12">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold"><Bell size={24} /> Notifications</h1>
      <p className="mt-2 text-muted">Updates about your orders, with the tracking number you can use on the Track page.</p>

      {orders === null ? (
        <p role="alert" className="mt-6 max-w-2xl rounded-2xl bg-accent-100 p-4 text-sm font-semibold">Your notifications could not be loaded. Try again shortly.</p>
      ) : !notes.length ? (
        <div className="mt-6 max-w-md rounded-2xl bg-white p-6 text-center shadow-card">
          <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700"><Bell size={24} /></span>
          <p className="font-bold">Nothing yet</p>
          <p className="mt-1 text-sm text-muted">When you place an order, its tracking number and updates show up here.</p>
          <Link href="/shop" className="btn-green mt-4">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-6 max-w-2xl space-y-3">
          {notes.map((n) => {
            const Icon = ICONS[n.icon];
            return (
              <li key={n.id} className="overflow-hidden rounded-2xl bg-white p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <span className={`grid size-11 flex-none place-items-center rounded-full text-white ${TONES[n.tone]}`}><Icon size={20} strokeWidth={2.6} /></span>
                  <div className="min-w-0 flex-1">
                    <b className="block text-[15.5px] leading-snug">{n.title}</b>
                    {n.date && <small className="mt-0.5 block text-[12.5px] text-muted">{new Date(n.date).toLocaleDateString('en-NG', { dateStyle: 'long' })}</small>}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{n.text}</p>

                <div className="mt-3.5 rounded-xl bg-cream p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Tracking number</p>
                  <div className="mt-1.5"><CopyNumber value={n.code ?? n.id} /></div>
                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-2.5 text-sm">
                    <span className="text-muted">Total</span>
                    <b className="text-base">{naira(n.total)}</b>
                  </div>
                </div>

                <Link href={`/track?id=${encodeURIComponent(n.code ?? n.id)}`} className="btn-green mt-3.5 w-full">Track this order</Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
