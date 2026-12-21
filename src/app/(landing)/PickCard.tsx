'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cn, naira } from '@/lib/format';
import type { Product } from '@/lib/products';

export default function PickCard({ product: p }: { product: Product }) {
  const { add } = useCart();
  const [liked, setLiked] = useState(false);

  return (
    <article className="relative overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/[0.04]">
      <Link href={`/product/${p.id}`} className="relative block aspect-square bg-[#f6f1ea]">
        <Image src={p.shopImage ?? p.image} alt={p.name} fill sizes="(max-width: 768px) 50vw, 280px" className="object-cover" />
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-bold shadow-sm">
          {p.reviews ? <><Star size={12} className="text-star" fill="currentColor" aria-hidden /> {p.rating} <span className="font-medium text-muted">({p.reviewsLabel})</span></> : <span className="font-medium text-muted">New</span>}
        </span>
        {!p.inStock && <span className="absolute right-0 top-0 rounded-bl-xl bg-ink/80 px-2.5 py-0.5 text-xs font-bold text-white">Out of Stock</span>}
      </Link>
      <button
        type="button"
        aria-label={`${liked ? 'Remove' : 'Add'} ${p.name} ${liked ? 'from' : 'to'} wishlist`}
        aria-pressed={liked}
        onClick={() => setLiked((v) => !v)}
        className={cn('absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 shadow-sm', liked ? 'text-danger' : 'text-[#6a6a6a]')}
      >
        <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
      </button>
      <div className="flex items-end justify-between gap-2 p-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold"><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
          <p className="mt-0.5 text-brand-800">
            <b className="text-base font-extrabold">{naira(p.price)}</b> <span className="text-[12.5px] font-semibold text-ink-2">/ {p.unit}</span>
          </p>
        </div>
        <button
          type="button"
          aria-label={`Add ${p.name} to cart`}
          disabled={!p.inStock}
          onClick={() => add(p.id)}
          className="grid size-9 flex-none place-items-center rounded-full bg-gradient-to-b from-brand-500 to-brand-800 text-white transition active:scale-95 disabled:opacity-40"
        >
          <Plus size={20} />
        </button>
      </div>
    </article>
  );
}
