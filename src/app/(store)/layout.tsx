import { Suspense } from 'react';
import { HeaderSkeleton, PanelsSkeleton } from '@/components/Skeleton';
import StoreProviders from '@/context/StoreProviders';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import VoiceAssistant from '@/components/voice/VoiceAssistant';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<><HeaderSkeleton /><PanelsSkeleton /></>}>
    <StoreProviders>
      <>
        <Header />
        <main>{children}</main>
        <Footer />
        <VoiceAssistant />
      </>
    </StoreProviders>
    </Suspense>
  );
}
