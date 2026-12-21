import type { Metadata } from 'next';
import OrderStatusView from './OrderStatusView';
import { getUser } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Order Status', robots: { index: false } };

export default async function OrderStatusPage({ searchParams }: { searchParams: Promise<{ status?: string; orderId?: string }> }) {
  const { status = '', orderId = '' } = await searchParams;
  return <OrderStatusView status={status} orderId={orderId} signedIn={Boolean(await getUser())} />;
}
