import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AdminView from './AdminView';
import { isAdmin } from '@/lib/admin-auth';
import { listOrders } from '@/lib/order-store';
import type { Order } from '@/lib/orders';

export const metadata: Metadata = { title: 'Admin Dashboard', robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');

  let orders: Order[] = [];
  let ordersFailed = false;
  try {
    orders = await listOrders();
  } catch (error) {
    console.error('Could not load orders', error);
    ordersFailed = true;
  }
  return <AdminView orders={orders} ordersFailed={ordersFailed} />;
}
