'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Award, Check, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import QtyStepper from '@/components/QtyStepper';
import Stars from '@/components/Stars';
import { WishButton } from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import { cn, naira } from '@/lib/format';
import { DELIVERY_FEE, type Product } from '@/lib/products';

const TABS = ['Description', 'Reviews', 'Shipping Info'] as const;
type Tab = (typeof TABS)[number];

const SAMPLE_REVIEWS = [
  { name: 'Ime O.', text: 'Very fresh and clean. Delivery was quick too!' },
  { name: 'Blessing A.', text: 'The chicken was well dressed and tasted great. Will order again.' },
  { name: 'Uduak E.', text: 'Good value for money. Packaging was neat and hygienic.' },
];

export default function ProductDetail({ product: p }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const gallery = p.gallery ?? [p.image];
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>('Description');

  return (
    <>
      <div className="grid grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)] items-start gap-[18px] max-[900px]:grid-cols-1">
        {/* Thumbnails */}
        <div className="flex flex-col gap-2.5 max-[900px]:order-2 max-[900px]:flex-row" role="tablist" aria-label="Product images">
          {gallery.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Image ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn(
                'relative aspect-square overflow-hidden rounded-[10px] border-2 bg-white max-[900px]:w-[60px]',
                i === active ? 'border-brand-600' : 'border-transparent',
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>

        {/* Main image */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-[#f3eee6] shadow-card max-[900px]:aspect-[4/3]">
          <Image src={gallery[active]} alt={p.name} fill priority sizes="(max-width: 900px) 100vw, 520px" className="object-cover" />
          <WishButton name={p.name} className="right-3.5 top-3.5 size-[34px]" />
        </div>

        {/* Info */}
        <div>
          <h1 className="text-[34px] font-extrabold">{p.name}</h1>
          <div className="mb-4 mt-2.5">
            {p.reviews ? <Stars rating={p.rating} label={p.reviews.toLocaleString()} full /> : <span className="text-[12px] font-semibold text-muted">New</span>}
          </div>
          <p className="text-[38px] font-extrabold tracking-tight text-brand-800">
            {naira(p.price)} <span className="text-xl font-semibold">/ {p.unit}</span>
          </p>
          <p className="mt-3 max-w-[420px] text-base text-ink-2">{p.short}</p>

          <ul className="my-[18px] mb-6 space-y-2.5">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2.5 text-[15px]">
                <i className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                  <Check size={13} strokeWidth={3} />
                </i>
                {h}
              </li>
            ))}
          </ul>

          {!p.inStock && <p className="mb-3 font-semibold text-danger">Currently out of stock</p>}

          <div className="flex items-center gap-3.5">
            <QtyStepper value={qty} onChange={setQty} />
            <button type="button" className="btn-green h-11 flex-1" disabled={!p.inStock} onClick={() => add(p.id, qty)}>
              <ShoppingCart size={18} /> Add to Cart
            </button>
          </div>
          <button
            type="button"
            className="btn-outline mt-3.5 h-12 w-full text-base"
            disabled={!p.inStock}
            onClick={() => {
              add(p.id, qty);
              router.push('/checkout');
            }}
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* Perks */}
      <div className="mt-9 grid grid-cols-3 gap-4 rounded-[14px] bg-sand px-8 py-5 max-sm:grid-cols-1">
        {[
          { icon: Truck, t: 'Fast Delivery', s: 'in Uyo' },
          { icon: ShieldCheck, t: 'Secure', s: 'Payment' },
          { icon: Award, t: 'Quality', s: 'Guaranteed' },
        ].map(({ icon: Icon, t, s }) => (
          <div key={t} className="flex items-center gap-2.5 text-[13.5px] leading-tight">
            <Icon size={26} strokeWidth={1.75} />
            <span>
              <strong className="block font-bold">{t}</strong>
              <small className="text-[13px] text-muted">{s}</small>
            </span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-[26px]">
        <div role="tablist" className="flex gap-7 border-b border-line">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                '-mb-px border-b-[3px] py-2.5 text-[15px]',
                tab === t ? 'border-brand-700 font-extrabold text-brand-800' : 'border-transparent font-semibold text-ink-2',
              )}
            >
              {t === 'Reviews' ? `Reviews (${p.reviews.toLocaleString()})` : t}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="max-w-[760px] py-[18px] text-[15px] text-ink-2">
          {tab === 'Description' && <p>{p.description}</p>}
          {tab === 'Reviews' &&
            SAMPLE_REVIEWS.map((r) => (
              <div key={r.name} className="border-b border-line py-3">
                <strong className="block text-ink">{r.name}</strong>
                {r.text}
              </div>
            ))}
          {tab === 'Shipping Info' && (
            <p>
              We deliver within Uyo the same day for orders placed before 2pm. A flat delivery fee of {naira(DELIVERY_FEE)} applies. Chilled products are packed
              in insulated bags to keep them fresh.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
