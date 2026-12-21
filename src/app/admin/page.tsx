import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AdminView from './AdminView';
import { isAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Admin Dashboard', robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');

  // Orders move to the API with checkout.
  return <AdminView orders={[]} ordersFailed={false} />;
}
