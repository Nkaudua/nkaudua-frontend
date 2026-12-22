'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/* Shows a tracking number with a button to copy it. */
export default function CopyNumber({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy tracking number ${value}`}
      onClick={async () => {
        await navigator.clipboard?.writeText(value).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      className="flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2 text-left active:scale-[0.99]">
      <span className="min-w-0 break-all text-[12.5px] font-bold leading-snug text-brand-800">{value}</span>
      <span className="flex flex-none items-center gap-1 text-[12px] font-semibold text-muted">{done ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</span>
    </button>
  );
}
