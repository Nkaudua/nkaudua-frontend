import Link from 'next/link';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import Logo from './Logo';

const linkCls = 'mb-[7px] flex items-start gap-2 text-[13.5px] text-ink-2 hover:text-brand-700 max-sm:gap-1.5 max-sm:text-[12px] [&>svg]:mt-[3px] [&>svg]:flex-none';

export default function Footer() {
  return (
    <footer className="bg-cream-2 pt-10">
      <div className="container-ff grid grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-7 pb-8 max-[1080px]:grid-cols-3 max-sm:grid-cols-3 max-sm:gap-x-3">
        <div className="max-[1080px]:col-span-full">
          <Logo size="lg" />
        </div>
        <div>
          <h4 className="mb-3 text-[14.5px] font-extrabold max-sm:text-[13px]">Quick Links</h4>
          <Link className={linkCls} href="/">Home</Link>
          <Link className={linkCls} href="/shop">Shop</Link>
        </div>
        <div>
          <h4 className="mb-3 text-[14.5px] font-extrabold max-sm:text-[13px]">Customer Care</h4>
          <Link className={linkCls} href="#">Return Policy</Link>
        </div>
        <div id="contact" className="scroll-mt-40">
          <h4 className="mb-3 text-[14.5px] font-extrabold max-sm:text-[13px]">Contact Us</h4>
          <p className={linkCls}><MapPin size={16} /> Uyo, Akwa Ibom State</p>
          <p className={linkCls}><Phone size={16} /> 0812 345 6789</p>
          <a className={linkCls} href="#"><MessageCircle size={16} /> WhatsApp Us</a>
        </div>
      </div>
      <div className="container-ff flex items-center justify-between border-t border-line pb-[22px] pt-4 text-[13px] text-ink-2 max-sm:flex-wrap max-sm:gap-x-4 max-sm:gap-y-3 max-sm:text-xs">
        <span>© {new Date().getFullYear()} Ñkaudua. All rights reserved.</span>
      </div>
    </footer>
  );
}
