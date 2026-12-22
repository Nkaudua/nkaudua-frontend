'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/format';

const row =
  'relative mb-1 flex h-[clamp(1.75rem,calc((100vh-14rem)/11),3rem)] w-[calc(100%-0.5rem)] flex-none items-center gap-3 whitespace-nowrap pl-4 text-left text-[14.5px] font-semibold ml-2 max-sm:ml-1.5 max-sm:w-[calc(100%-0.375rem)] max-sm:gap-2 max-sm:pl-2.5 max-sm:text-[12px]';

/* A plain rail row (Logout and the like). */
export const railTab = (_active = false) => cn(row, 'rounded-full text-white/75 transition-colors hover:text-white');

/* The rail's icons. One white tab, carved into the bar with curved corners, slides to the selected row. */
export function RailNav<T extends string>({ items, value, onChange, label }: { items: { label: T; icon: LucideIcon }[]; value: T; onChange: (v: T) => void; label: string }) {
  const nav = useRef<HTMLElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (el) setBox({ top: el.offsetTop, height: el.offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [value]);

  return (
    <nav ref={nav} aria-label={label} className="relative mt-4 flex min-h-0 w-full flex-1 flex-col items-stretch py-5">
      {box && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 left-2 rounded-l-full bg-white transition-[transform,height] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] max-sm:left-1.5 before:absolute before:-top-5 before:right-0 before:size-5 before:[background:radial-gradient(circle_at_0_0,transparent_19.5px,#fff_20px)] after:absolute after:-bottom-5 after:right-0 after:size-5 after:[background:radial-gradient(circle_at_0_100%,transparent_19.5px,#fff_20px)]"
          style={{ top: 0, height: box.height, transform: `translateY(${box.top}px)` }}
        />
      )}
      {items.map(({ label: name, icon: Icon }) => {
        const active = name === value;
        return (
          <button key={name} type="button" title={name} aria-label={name} aria-current={active ? 'page' : undefined} onClick={() => onChange(name)} className={cn(row, 'z-10 rounded-full transition-colors duration-300', active ? 'text-brand-700' : 'text-white/75 hover:text-white')}>
            <Icon size={20} className="flex-none" /> {name}
          </button>
        );
      })}
    </nav>
  );
}
