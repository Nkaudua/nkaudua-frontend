import type { Metadata } from 'next';
import TrackView from './TrackView';
import { getUser } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Track Order' };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <TrackView initialId={id ?? ''} signedIn={Boolean(await getUser())} />;
}
