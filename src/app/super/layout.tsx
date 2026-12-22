import { Suspense } from 'react';
import { AdminSkeleton } from '@/components/Skeleton';
import StoreProviders from '@/context/StoreProviders';

export default function SuperLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <StoreProviders>{children}</StoreProviders>
    </Suspense>
  );
}
