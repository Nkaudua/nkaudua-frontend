import type { Metadata } from 'next';
import AdminView from './AdminView';
import LoginForm from './LoginForm';
import { isAdmin } from '@/lib/admin-auth';
import { listOrders } from '@/lib/order-store';
import type { Order } from '@/lib/orders';

export const metadata: Metadata = { title: 'Admin Dashboard', robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <LoginForm configured={Boolean(process.env.ADMIN_PASSWORD)} />;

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
