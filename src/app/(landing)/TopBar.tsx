'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, ListChecks, MapPin, Menu, Search, ShoppingCart, X } from 'lucide-react';
import { useMarketList } from '@/components/market/useMarketList';
import Logo from '@/components/Logo';
import VoiceOrder from '@/components/voice/VoiceOrder';
import { useCart } from '@/context/CartContext';

const links = [
  { href: '/shop', label: 'Shop' },
  { href: '/market-list', label: 'Market List' },
  { href: '/track', label: 'Track Order' },
];

const menuLinks = [{ href: '/', label: 'Home' }, ...links, { href: '/notifications', label: 'Notifications' }, { href: '/account', label: 'Account' }, { href: '/shop#contact', label: 'Contact' }];

export default function TopBar() {
  const router = useRouter();
  const { count, ready } = useCart();
  const list = useMarketList();
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="bg-gradient-to-b from-brand-700 to-brand-800 pb-14 pt-4 text-white md:pb-16">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
      <div className="flex items-center justify-between text-[13.5px] font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={16} /> Delivering in Uyo, Akwa Ibom
        </span>
        <nav aria-label="Main" className="hidden items-center gap-5 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>
          ))}
        </nav>
      </div>

      <div className="mt-3.5 flex items-center gap-2.5 md:mt-4 md:gap-4">
        <div className="mr-4 hidden flex-none md:block"><Logo light /></div>
        <div ref={menu} className="relative flex-none md:hidden">
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="top-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-xl bg-white/15 transition hover:bg-white/25"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          {menuOpen && (
            <nav id="top-menu" aria-label="Menu" className="absolute left-0 top-full z-50 mt-2 w-56 rounded-2xl border border-line bg-white p-1.5 shadow-lift">
              {menuLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-ink-2 hover:bg-brand-50 hover:text-brand-800">
                  {l.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <form
          role="search"
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-white pl-3.5 pr-1 text-ink md:h-12 md:max-w-[680px]"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
          }}
        >
          <Search size={18} className="flex-none text-brand-700" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="What do you want to buy?"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#7a7d78]"
          />
          <VoiceOrder />
        </form>
        <Link href="/market-list" aria-label={`Market list, ${list.count} items`} className="relative ml-auto hidden size-12 flex-none place-items-center rounded-xl bg-white/15 transition hover:bg-white/25 md:grid">
          <ListChecks size={22} />
          {list.count > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-500 px-1 text-[10.5px] font-extrabold text-white">{list.count}</span>}
        </Link>
        <Link href="/notifications" aria-label="Notifications" className="grid size-11 flex-none place-items-center rounded-xl bg-white/15 transition hover:bg-white/25 md:size-12">
          <Bell size={22} />
        </Link>
        <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-11 md:ml-0 md:size-12 flex-none place-items-center rounded-xl bg-white/15 transition hover:bg-white/25">
          <ShoppingCart size={22} />
          {ready && count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10.5px] font-extrabold text-white">{count}</span>
          )}
        </Link>
      </div>
      </div>
    </header>
  );
}
