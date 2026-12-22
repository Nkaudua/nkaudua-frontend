import { Suspense } from 'react';
import { LandingSkeleton } from '@/components/Skeleton';
import StoreProviders from '@/context/StoreProviders';
import BottomNav from './BottomNav';
import VoiceAssistant from '@/components/voice/VoiceAssistant';
import Footer from '@/components/Footer';

/* App-styled landing: a bottom tab bar on phones, a full-width site with a footer on desktop. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LandingSkeleton />}>
    <StoreProviders>
      <>
        <main className="min-h-screen bg-white pb-24 md:pb-0">{children}</main>
        <div className="max-md:hidden">
          <Footer />
        </div>
        <BottomNav />
        <VoiceAssistant />
      </>
    </StoreProviders>
    </Suspense>
  );
}
