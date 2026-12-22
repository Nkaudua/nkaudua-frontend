import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import LoginForm from './LoginForm';
import { isSuperAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Super Admin Sign In', robots: { index: false } };

export default async function SuperLoginPage() {
  if (await isSuperAdmin()) redirect('/super');
  return <LoginForm />;
}
