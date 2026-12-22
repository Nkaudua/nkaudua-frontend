'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, House, ListChecks, ShoppingCart, Truck, type LucideIcon } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useMarketList } from '@/components/market/useMarketList';
import { cn } from '@/lib/format';

const tab = (href: string, label: string, Icon: LucideIcon, active: boolean) => (
  <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('flex flex-1 flex-col items-center gap-0.5 py-2 text-[11.5px] font-semibold', active ? 'text-brand-700' : 'text-muted')}>
    <Icon size={22} />
    {label}
  </Link>
);

export default function BottomNav() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const list = useMarketList();

  return (
    <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white shadow-[0_-4px_16px_rgb(0_0_0/0.05)] md:hidden">
      <div className="mx-auto flex max-w-[520px] items-end px-2">
        {tab('/', 'Home', House, pathname === '/')}
        <Link href="/cart" aria-label={`Cart, ${count} items`} aria-current={pathname.startsWith('/cart') ? 'page' : undefined} className={cn('relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11.5px] font-semibold', pathname.startsWith('/cart') ? 'text-brand-700' : 'text-muted')}>
          <ShoppingCart size={22} />
          Cart
          {ready && count > 0 && <span className="absolute right-[22%] top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-extrabold text-white">{count}</span>}
        </Link>
        <Link href="/market-list" aria-label={`Market list, ${list.count} items`} aria-current={pathname.startsWith('/market-list') ? 'page' : undefined} className="relative -mt-6 mb-2 grid size-[60px] flex-none place-items-center rounded-full border-4 border-white bg-gradient-to-b from-brand-500 to-brand-800 text-white shadow-lift">
          <ListChecks size={26} />
          {list.count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] font-extrabold text-white">{list.count}</span>
          )}
        </Link>
        {tab('/notifications', 'Alerts', Bell, pathname.startsWith('/notifications'))}
        {tab('/track', 'Track', Truck, pathname.startsWith('/track'))}
      </div>
    </nav>
  );
}
