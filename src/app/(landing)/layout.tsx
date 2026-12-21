import StoreProviders from '@/context/StoreProviders';
import BottomNav from './BottomNav';
import Footer from '@/components/Footer';

/* App-styled landing: a bottom tab bar on phones, a full-width site with a footer on desktop. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProviders>
      <>
        <main className="min-h-screen bg-white pb-24 md:pb-0">{children}</main>
        <div className="max-md:hidden">
          <Footer />
        </div>
        <BottomNav />
      </>
    </StoreProviders>
  );
}
