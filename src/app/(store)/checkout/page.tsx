import type { Metadata } from 'next';
import CheckoutView from './CheckoutView';
import { getUser } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  return <CheckoutView signedInAs={(await getUser())?.email ?? null} />;
}
