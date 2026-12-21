import StoreProviders from '@/context/StoreProviders';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <StoreProviders>{children}</StoreProviders>;
}
