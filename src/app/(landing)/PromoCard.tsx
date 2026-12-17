import Image from 'next/image';
import Link from 'next/link';
import { Bebas_Neue } from 'next/font/google';
import { ArrowRight } from 'lucide-react';
import styles from './promo.module.css';

const display = Bebas_Neue({ weight: '400', subsets: ['latin'], display: 'swap' });

/* Student food offer, laid out like a restaurant menu board:
   brown backdrop, red panel with a big title, orange strip, price bubble, plate breaking out of the panel. */
export default function PromoCard() {
  return (
    <Link
      href="/shop"
      className={`${styles.card} relative isolate block h-[196px] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_70%_30%,#7a3d1c,#4a2210_70%)] shadow-[0_8px_22px_rgb(74_34_16/0.4)] md:h-[240px]`}
    >
      {/* orange strip peeking below the red panel; doubles as the button */}
      <span className="absolute inset-x-3 bottom-2 flex h-10 items-end justify-between rounded-b-2xl rounded-t-md bg-gradient-to-r from-[#ff9f1c] to-[#ffb938] px-4 pb-1.5 md:h-12 md:pb-2">
        <span className={`${display.className} text-[17px] tracking-wider text-[#5a1a0a] md:text-[21px]`}>Order today · Uyo</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide text-[#5a1a0a] md:text-xs">
          Grab it <ArrowRight size={14} />
        </span>
      </span>

      {/* red panel */}
      <span aria-hidden className="absolute inset-x-3 bottom-[34px] top-3 rounded-2xl bg-[linear-gradient(110deg,#a30f17,#cf1620_55%,#e2321c)] shadow-[0_4px_0_rgb(0_0_0/0.18)] md:bottom-[42px]" />

      {/* the plate, breaking out of the panel */}
      <div className="absolute -right-3 bottom-[26px] top-[-6px] w-[60%] [mask-image:radial-gradient(ellipse_62%_58%_at_48%_52%,#000_66%,transparent_100%)] md:bottom-[34px]">
        <Image src="/images/offer-student-rice.jpg" alt="" fill sizes="(max-width: 768px) 60vw, 320px" className={`${styles.photo} scale-110 object-cover object-[60%_50%]`} />
      </div>
      <span aria-hidden className={styles.steam} style={{ right: '30%', top: '24%', animationDelay: '0s' }} />
      <span aria-hidden className={styles.steam} style={{ right: '19%', top: '20%', animationDelay: '1.2s' }} />
      <span aria-hidden className={styles.steam} style={{ right: '10%', top: '26%', animationDelay: '2.3s' }} />

      {/* title and words */}
      <span className="relative z-10 flex h-full max-w-[56%] flex-col justify-center pb-9 pl-6 pr-1 pt-2 md:pb-11 md:pl-9">
        <strong className={`${display.className} text-[34px] font-normal uppercase leading-[0.9] tracking-wide text-[#ffe9b0] [text-shadow:0_2px_0_rgb(0_0_0/0.22)] md:text-[50px]`}>
          Student
          <br />
          Jollof Rice
        </strong>
        <em className="mt-1.5 text-[11px] leading-snug text-white/90 md:mt-2.5 md:text-[13.5px]">
          Na person wey chop dey read beta. Student food, sharp sharp.
        </em>
      </span>

      {/* price bubble */}
      <span className="absolute bottom-[44px] left-[46%] z-10 grid size-[64px] -translate-x-1/2 place-items-center rounded-full bg-[#ffe0a3] text-[#a30f17] shadow-lg md:bottom-[56px] md:size-[84px]">
        <span className="text-center leading-none">
          <small className="block text-[8px] font-extrabold uppercase tracking-widest md:text-[10px]">Only</small>
          <b className={`${display.className} block text-[23px] leading-[0.95] md:text-[31px]`}>₦2,500</b>
        </span>
      </span>
    </Link>
  );
}
