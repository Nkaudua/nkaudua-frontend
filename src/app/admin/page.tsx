import type { Metadata } from 'next';
import AdminView from './AdminView';

export const metadata: Metadata = { title: 'Admin Dashboard' };

export default function AdminPage() {
  return <AdminView />;
}
