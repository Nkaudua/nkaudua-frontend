'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';

export default function Newsletter() {
  const { notify } = useCart();
  const [email, setEmail] = useState('');

  return (
    <section className="overflow-hidden bg-[radial-gradient(120%_140%_at_20%_0%,#52066c,var(--color-brand-950)_70%)] text-white">
      <div className="container-ff grid min-h-[140px] grid-cols-[240px_1fr_minmax(260px,420px)] items-center gap-6 max-[1080px]:grid-cols-[180px_1fr] max-sm:grid-cols-1 max-sm:pt-6">
        <div className="relative h-[140px] self-end [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_85%,transparent)] max-sm:hidden">
          <Image src="/images/woman.jpg" alt="Ñkaudua" fill sizes="240px" className="object-cover object-top" />
        </div>
        <div>
          <h2 className="text-[22px] font-extrabold">Get Exclusive Offers</h2>
          <p className="mt-2 max-w-[330px] text-[13.5px] opacity-90">Subscribe to our newsletter and get the latest deals on fresh chicken.</p>
        </div>
        <form
          className="flex rounded-xl bg-white p-[5px] max-[1080px]:col-span-full max-[1080px]:mb-5"
          onSubmit={(e) => {
            e.preventDefault();
            notify('Thanks! You are subscribed.');
            setEmail('');
          }}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address"
            className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none"
          />
          <button className="btn-orange rounded-[9px] px-[18px] py-[9px] text-sm shadow-none">Subscribe</button>
        </form>
      </div>
    </section>
  );
}
