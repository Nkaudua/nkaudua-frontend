import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SuperShell from './SuperShell';
import { isSuperAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Super Admin', robots: { index: false } };

export default async function SuperPage() {
  if (!(await isSuperAdmin())) redirect('/super/login');
  return <SuperShell />;
}
