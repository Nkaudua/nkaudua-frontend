import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { customerLogout } from '../../(auth)/login/actions';
import { getUser } from '@/lib/admin-auth';
import { fetchMyOrders } from '@/lib/order-data';
import { ORDER_LABEL } from '@/lib/orders';
import { naira } from '@/lib/format';

export const metadata: Metadata = { title: 'My Account', robots: { index: false } };

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect('/login?next=/account');
  const orders = await fetchMyOrders();
  return (
    <div className="container-ff py-12">
      <h1 className="text-2xl font-extrabold">My account</h1>
      <p className="mt-2 text-muted">Signed in as <b className="text-ink">{user.email}</b></p>

      <h2 className="mb-3 mt-8 text-lg font-extrabold">My orders</h2>
      {orders === null ? (
        <p role="alert" className="rounded-2xl bg-accent-100 p-4 text-sm font-semibold">Your orders could not be loaded. Try again shortly.</p>
      ) : !orders.length ? (
        <p className="max-w-md rounded-2xl bg-white p-5 text-sm text-muted shadow-card">No orders yet. <Link href="/shop" className="font-semibold text-brand-700">Start shopping</Link></p>
      ) : (
        <ul className="max-w-2xl space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/track?id=${encodeURIComponent(o.id)}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card">
                <span className="min-w-0">
                  <b className="block truncate text-sm">#{o.id}</b>
                  <small className="text-muted">{o.created_at ? new Date(o.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' }) : ''}</small>
                </span>
                <span className="text-right">
                  <b className="block text-brand-800">{naira(o.total_kobo / 100)}</b>
                  <small className="text-muted">{ORDER_LABEL[o.status] ?? o.status}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <form action={customerLogout} className="mt-8">
        <button className="btn-green">Sign out</button>
      </form>
    </div>
  );
}
