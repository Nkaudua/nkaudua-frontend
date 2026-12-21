import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import LoginForm from './LoginForm';
import { adminConfigured, isAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Admin Sign In', robots: { index: false } };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin');
  return <LoginForm configured={adminConfigured()} />;
}
