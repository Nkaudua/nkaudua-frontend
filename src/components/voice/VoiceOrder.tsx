'use client';

import { useSyncExternalStore } from 'react';
import { Mic } from 'lucide-react';
import { cn } from '@/lib/format';
import { OPEN_VOICE, speechSupported } from './support';

/* The mic beside the search box: opens the voice assistant. */
export default function VoiceOrder({ className }: { className?: string }) {
  const supported = useSyncExternalStore(() => () => {}, speechSupported, () => false);
  if (!supported) return null;
  return (
    <button
      type="button"
      aria-label="Shop by voice"
      onClick={() => window.dispatchEvent(new Event(OPEN_VOICE))}
      className={cn('grid size-9 flex-none place-items-center rounded-lg text-brand-700 hover:bg-brand-50', className)}
    >
      <Mic size={20} />
    </button>
  );
}
