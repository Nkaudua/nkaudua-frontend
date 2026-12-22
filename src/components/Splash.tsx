'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useState } from 'react';

/* The opening screen before the login page: the logo, five dots running along, and a line at the bottom.
   It shows once per visit (until the tab is closed) and then fades away. */
const KEY = 'nk_splash_seen';
const SHOW_MS = 6000;
const FADE_MS = 600;

export default function Splash() {
  const [phase, setPhase] = useState<'show' | 'fade' | 'gone'>('show');
  const [dot, setDot] = useState(0);

  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) setPhase('gone');
    } catch {}
  }, []);

  useEffect(() => {
    if (phase !== 'show') return;
    const tick = setInterval(() => setDot((d) => (d + 1) % 5), 450);
    const fade = setTimeout(() => setPhase('fade'), SHOW_MS);
    return () => {
      clearInterval(tick);
      clearTimeout(fade);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'fade') return;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    const done = setTimeout(() => setPhase('gone'), FADE_MS);
    return () => clearTimeout(done);
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      role="status"
      aria-label="Loading Ñkaudua"
      className={`fixed inset-0 z-[500] flex flex-col items-center bg-white transition-opacity ${phase === 'fade' ? 'opacity-0' : 'opacity-100'}`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-10">
        <Image src="/images/nkaudua-logo.png" alt="Ñkaudua" width={1447} height={227} priority className="h-auto w-[210px] animate-[splash-pop_0.7s_ease-out_both]" />
        <div className="flex gap-2.5" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`size-2 rounded-full transition-all duration-300 ${dot === i ? 'scale-125 bg-brand-700' : 'bg-[#e4dfe9]'}`} />
          ))}
        </div>
      </div>
      <p className="pb-9 text-center text-[12px] text-muted">
        Fresh chicken and market runs
        <b className="mt-0.5 block text-[15px] font-extrabold text-brand-700">Ñkaudua</b>
      </p>
    </div>
  );
}
