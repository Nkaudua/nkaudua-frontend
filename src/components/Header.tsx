'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, ChevronDown, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import Logo from './Logo';
import VoiceOrder from './voice/VoiceOrder';
import { useCart } from '@/context/CartContext';
import { CATEGORIES } from '@/lib/products';
import { cn } from '@/lib/format';

const navItem = 'inline-flex items-center gap-1 rounded-[10px] px-4 py-2 text-[14.5px] font-semibold text-white hover:bg-white/10';
const activeItem = 'bg-gradient-to-b from-[#a62bcb] to-[#6c078d] shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]';
const ddMenu =
  'invisible absolute left-0 top-[calc(100%+6px)] z-[60] min-w-[190px] -translate-y-1 rounded-xl bg-white p-1.5 opacity-0 shadow-lift transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 max-[900px]:static max-[900px]:hidden max-[900px]:bg-white/5 max-[900px]:shadow-none max-[900px]:group-focus-within:block max-[900px]:group-hover:block';
const ddLink = 'block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-brand-50 hover:text-brand-800 max-[900px]:text-white max-[900px]:hover:bg-white/10';

function SearchBox({ className }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  return (
    <form
      role="search"
      className={cn('flex h-[46px] items-center rounded-[14px] bg-sand pl-[18px] pr-2', className)}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
      }}
    >
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for chicken..."
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#7a7d78]"
      />
      <VoiceOrder />
      <button aria-label="Search" className="grid size-9 place-items-center">
        <Search size={20} />
      </button>
    </form>
  );
}

export default function Header() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const is = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_1px_0_var(--color-line)]">
      <div className="container-ff flex h-[78px] items-center gap-7 max-[900px]:h-16 max-[900px]:gap-3.5">
        <Logo />
        <button type="button" className="inline-flex items-center gap-1.5 rounded-xl bg-sand px-3.5 py-2.5 text-sm font-semibold max-[1080px]:hidden">
          Uyo, AKS <ChevronDown size={16} />
        </button>
        <SearchBox className="max-w-[520px] flex-1 max-[900px]:hidden" />
        <div className="ml-auto flex items-center gap-[22px] max-[900px]:gap-3.5">
          <Link href="/notifications" aria-label="Notifications" className="grid place-items-center p-1">
            <Bell size={22} />
          </Link>
          <Link href="/account" className="inline-flex items-center gap-1.5 text-sm font-semibold max-[900px]:hidden">
            <User size={22} /> Account <ChevronDown size={16} />
          </Link>
          <button
            type="button"
            className="hidden place-items-center p-1 max-[900px]:grid"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
          <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid place-items-center">
            <ShoppingCart size={26} />
            {ready && count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-white bg-danger px-1 text-[10px] font-extrabold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav aria-label="Main" className={cn('bg-gradient-to-r from-[#52066c] via-brand-900 to-[#3d0451]', open ? 'max-[900px]:block' : 'max-[900px]:hidden')}>
        <div className="container-ff flex h-[54px] items-center justify-between max-[900px]:h-auto max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-2.5 max-[900px]:py-3">
          <SearchBox className="hidden max-[900px]:flex" />
          <div className="flex items-center gap-1.5 max-[900px]:flex-col max-[900px]:items-stretch">
            <Link href="/" className={cn(navItem, is('/') && activeItem)}>Home</Link>
            <div className="group relative">
              <Link href="/shop" className={cn(navItem, is('/shop') && activeItem)}>
                Shop <ChevronDown size={16} />
              </Link>
              <div className={ddMenu}>
                <Link className={ddLink} href="/shop">All Products</Link>
                <Link className={ddLink} href="/shop?sort=price-asc">Best Prices</Link>
                <Link className={ddLink} href="/shop?stock=in">In Stock</Link>
              </div>
            </div>
            <div className="group relative">
              <Link href="/shop" className={navItem}>
                Categories <ChevronDown size={16} />
              </Link>
              <div className={ddMenu}>
                {CATEGORIES.map((c) => (
                  <Link key={c.id} className={ddLink} href={`/shop?cat=${c.id}`}>{c.name}</Link>
                ))}
              </div>
            </div>
            <Link href="/market-list" className={cn(navItem, is('/market-list') && activeItem)}>Market List</Link>
            <Link href="/notifications" className={cn(navItem, 'min-[901px]:hidden', is('/notifications') && activeItem)}>Notifications</Link>
            <Link href="/#contact" className={navItem}>Contact</Link>
          </div>
          <Link href="/track" className="btn-pill-green px-[22px] py-2 text-center text-[14.5px] hover:from-brand-600 hover:to-brand-600">
            Track Order
          </Link>
        </div>
      </nav>
    </header>
  );
}
