import StoreProviders from '@/context/StoreProviders';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProviders>
      <>
        <Header />
        <main>{children}</main>
        <Footer />
      </>
    </StoreProviders>
  );
}
