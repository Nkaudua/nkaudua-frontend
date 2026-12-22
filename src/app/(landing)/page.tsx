import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Beef, Bird, Drumstick, Snowflake, Truck, type LucideIcon } from 'lucide-react';
import TopBar from './TopBar';
import PickCard from './PickCard';
import PromoCard from './PromoCard';
import { loadProducts } from '@/lib/catalog';
import { CATEGORIES } from '@/lib/products';

const CATEGORY_ICON: Record<string, LucideIcon> = { live: Bird, dressed: Drumstick, frozen: Snowflake, processed: Beef };

const SLIDES = [
  { promo: true, href: '/shop', title: 'Student special', text: '', cta: '' },
  { href: '/shop?cat=dressed', title: 'Dressed & Ready to Cook', text: 'Clean, fresh birds for your family meals.', cta: 'See Dressed', image: '/images/cat-dressed.jpg' },
  { href: '/market-list', title: 'Build Your Market List', text: 'Pick palm oil, pepper, egusi and more, then send your list.', cta: 'Start List', image: '/images/cat-processed.jpg' },
  { href: '/track', title: 'Where is my order?', text: 'Enter your order number to follow your delivery.', cta: 'Track Order', icon: true },
];

export default async function LandingPage() {
  const picks = [...(await loadProducts())].sort((a, b) => b.popularity - a.popularity).slice(0, 6);

  return (
    <>
      <TopBar />

      {/* White sheet that overlaps the header, like an app screen */}
      <div className="relative -mt-8 rounded-t-[28px] bg-white pt-6 md:-mt-10 md:pt-10">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        {/* Categories */}
        <section aria-label="Shop by category">
          <ul className="flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none] md:justify-center md:gap-12 [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((c) => (
              <li key={c.id} className="flex-none">
                <Link href={`/shop?cat=${c.id}`} className="flex w-[74px] flex-col items-center gap-2 text-center md:w-28">
                  <span className="grid size-[66px] place-items-center rounded-full bg-brand-50 text-brand-700 shadow-card ring-2 ring-brand-100 transition hover:bg-brand-100 md:size-24">
                    {(() => {
                      const Icon = CATEGORY_ICON[c.id] ?? Bird;
                      return <Icon className="size-7 md:size-10" strokeWidth={1.8} />;
                    })()}
                  </span>
                  <span className="text-[12.5px] font-semibold leading-tight">{c.name}</span>
                </Link>
              </li>
            ))}
            <li className="flex-none">
              <Link href="/shop" className="flex w-[74px] flex-col items-center gap-2 text-center md:w-28">
                <span className="grid size-[66px] place-items-center rounded-full bg-brand-700 text-white shadow-card md:size-24">
                  <ArrowRight size={26} />
                </span>
                <span className="text-[12.5px] font-semibold leading-tight">See All</span>
              </Link>
            </li>
          </ul>
        </section>

        {/* Offers */}
        <section aria-label="Exclusive offers" className="mt-7">
          <h2 className="text-[19px] font-extrabold md:text-2xl">Exclusive Offers for You</h2>
          <ul className="-mx-4 mt-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
            {SLIDES.map((s) => (
              <li key={s.title} className={`flex-none snap-start ${s.promo ? 'w-[92%] md:w-[calc((100%-1.5rem)/2)]' : 'w-[84%] md:w-[calc((100%-1.5rem)/4)]'}`}>
                {s.promo ? (
                  <PromoCard />
                ) : (
                  <Link href={s.href} className="relative flex h-[196px] flex-col md:h-[240px] justify-center overflow-hidden rounded-2xl bg-brand-800 p-5 text-white">
                    {s.image ? (
                      <Image src={s.image} alt="" fill sizes="(max-width: 768px) 84vw, 340px" className="object-cover" />
                    ) : (
                      <Truck aria-hidden size={110} className="absolute -right-4 bottom-2 text-white/15" />
                    )}
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-900/65 to-transparent" />
                    <span className="relative max-w-[78%]">
                      <strong className="block text-[19px] font-extrabold leading-tight">{s.title}</strong>
                      <small className="mt-1.5 block text-[12.5px] leading-snug text-white/85">{s.text}</small>
                      <span className="mt-3 inline-block rounded-full border border-white/80 px-3.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-wide">{s.cta}</span>
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Top picks */}
        <section aria-label="Top picks" className="mt-8 pb-8 md:mt-12 md:pb-14">
          <div className="flex items-center justify-between">
            <h2 className="text-[19px] font-extrabold md:text-2xl">Top Picks for You</h2>
            <Link href="/shop" className="link-green text-sm">See All <ArrowRight size={15} /></Link>
          </div>
          {!picks.length && <p className="mt-3 text-sm text-muted">No products to show yet. Please check back soon.</p>}
          <div className="mt-3.5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {picks.map((p) => (
              <PickCard key={p.id} product={p} />
            ))}
          </div>
        </section>
        </div>
      </div>
    </>
  );
}
