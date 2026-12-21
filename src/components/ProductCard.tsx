'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import Stars from './Stars';
import { useCart } from '@/context/CartContext';
import { cn, naira } from '@/lib/format';
import type { Product } from '@/lib/products';

export function WishButton({ name, className }: { name: string; className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Add ${name} to wishlist`}
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      className={cn('absolute z-10 grid size-[26px] place-items-center rounded-full bg-white/85 transition', on ? 'text-danger' : 'text-[#6a6a6a]', className)}
    >
      <Heart size={15} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export default function ProductCard({ product: p, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useCart();
  const href = `/product/${p.id}`;

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-[14px] bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-lift',
        compact ? 'p-2 pb-2.5' : 'px-3.5 pb-4 pt-2.5 max-sm:p-2 max-sm:pb-3',
      )}
    >
      <Link href={href} className={cn('relative block overflow-hidden rounded-[10px] bg-[#f6f1ea]', compact ? 'aspect-[1/0.86]' : 'aspect-video')}>
        <Image
          src={(compact ? p.shopImage : p.cardImage) ?? p.image}
          alt={p.name}
          fill
          sizes="(max-width: 560px) 50vw, (max-width: 1080px) 33vw, 280px"
          className="object-cover transition duration-300 group-hover:scale-[1.04]"
        />
        {!compact && p.badge === 'Fresh' && (
          <span className="absolute left-1 top-0.5 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-bold text-white">Fresh</span>
        )}
        {!compact && p.badge === 'Popular' && (
          <span className="absolute left-0.5 top-0.5 rounded-full bg-gradient-to-b from-accent-400 to-accent-600 px-3 py-1 text-xs font-bold text-white">Popular</span>
        )}
        {!p.inStock && (
          <span className="absolute bottom-0 right-0 rounded-tl-[10px] bg-ink/80 px-2.5 py-0.5 text-xs font-bold text-white">Out of Stock</span>
        )}
      </Link>
      <WishButton name={p.name} className={compact ? 'right-3 top-3' : 'right-[18px] top-3.5'} />

      <h3 className={cn('font-bold', compact ? 'mt-2.5 text-sm' : 'mt-3 text-[15px]')}>
        <Link href={href}>{p.name}</Link>
      </h3>
      <p className={cn('mt-1.5', compact ? 'text-copper' : 'text-brand-800')}>
        <strong className={cn('font-extrabold tracking-tight', compact ? 'text-[15px]' : 'text-[21px] max-sm:text-[17px]')}>{naira(p.price)}</strong>{' '}
        <span className={cn('font-semibold', compact ? 'text-[13px] text-ink-2' : 'text-sm')}>/ {p.unit}</span>
      </p>
      <div className={compact ? 'mb-2.5 mt-1' : 'mb-3.5 mt-1.5'}>
        {p.reviews ? <Stars rating={p.rating} label={p.reviewsLabel} /> : <span className="text-[12px] font-semibold text-muted">New</span>}
      </div>
      <button type="button" className="btn-cart mt-auto" disabled={!p.inStock} onClick={() => add(p.id)}>
        <ShoppingCart size={16} /> Add to Cart
      </button>
    </article>
  );
}
