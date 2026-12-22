import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SuperView from './SuperView';
import { isAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Super Admin', robots: { index: false } };

export default async function SuperPage() {
  if (!(await isAdmin())) redirect('/admin/login');
  return <SuperView />;
}
