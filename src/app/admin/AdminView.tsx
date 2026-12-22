'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Boxes, ClipboardList, History, House, ListChecks, LogOut, Package, TrendingUp, Truck, Users, type LucideIcon } from 'lucide-react';
import { logout } from './actions';
import DeliveryPanel from './DeliveryPanel';
import ActivityPanel from './panels/ActivityPanel';
import AnalyticsPanel from './panels/AnalyticsPanel';
import DashboardPanel from './panels/DashboardPanel';
import MarketPanel from './panels/MarketPanel';
import OrdersPanel from './panels/OrdersPanel';
import ProductsPanel from './panels/ProductsPanel';
import StaffPanel from './panels/StaffPanel';
import StockPanel from './panels/StockPanel';
import { cn } from '@/lib/format';

type Section = 'Dashboard' | 'Orders' | 'Delivery' | 'Products' | 'Stock' | 'Market list' | 'Sales' | 'Staff' | 'Activity';

const NAV: { label: Section; icon: LucideIcon }[] = [
  { label: 'Dashboard', icon: House },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Delivery', icon: Truck },
  { label: 'Products', icon: Package },
  { label: 'Stock', icon: Boxes },
  { label: 'Market list', icon: ListChecks },
  { label: 'Sales', icon: TrendingUp },
  { label: 'Staff', icon: Users },
  { label: 'Activity', icon: History },
];

export default function AdminView() {
  const [section, setSection] = useState<Section>('Dashboard');

  return (
    <div className="flex min-h-screen bg-cream max-[900px]:flex-col">
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-[240px] flex-none flex-col bg-[linear-gradient(180deg,#52066c,#3d0451)] px-3.5 py-5 text-white max-[900px]:static max-[900px]:h-auto max-[900px]:w-full max-[900px]:py-3">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 max-[900px]:mb-3">
          <span className="leading-tight">
            <Image src="/images/nkaudua-wordmark-white.png" alt="Ñkaudua" width={1182} height={195} className="h-auto w-[150px]" />
            <small className="mt-1 block text-xs text-white/75">Admin Panel</small>
          </span>
        </Link>
        <nav aria-label="Admin" className="flex flex-col gap-1 max-[900px]:flex-row max-[900px]:overflow-x-auto max-[900px]:pb-1">
          {NAV.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => setSection(label)}
              aria-current={section === label ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-[14.5px] font-semibold transition',
                section === label ? 'bg-gradient-to-b from-[#a62bcb] to-[#6c078d] shadow-md' : 'text-white/90 hover:bg-white/10',
              )}
            >
              <Icon size={19} /> {label}
            </button>
          ))}
        </nav>
        <button type="button" onClick={() => logout()} className="mt-auto flex items-center gap-3 px-3.5 py-2.5 text-[14.5px] font-semibold text-white/55 hover:text-white max-[900px]:mt-2">
          <LogOut size={19} /> Logout
        </button>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex-1">
        <header className="flex h-[70px] items-center justify-between border-b border-line bg-white px-7 max-sm:px-4">
          <h1 className="text-xl font-extrabold">{section}</h1>
          <span className="grid size-10 place-items-center rounded-full bg-brand-700 font-bold text-white" aria-label="Signed in as admin">A</span>
        </header>

        <div className="p-7 max-sm:p-4">
          {section === 'Dashboard' && <DashboardPanel go={setSection} />}
          {section === 'Orders' && <OrdersPanel />}
          {section === 'Delivery' && <DeliveryPanel />}
          {section === 'Products' && <ProductsPanel />}
          {section === 'Stock' && <StockPanel />}
          {section === 'Market list' && <MarketPanel />}
          {section === 'Sales' && <AnalyticsPanel />}
          {section === 'Staff' && <StaffPanel />}
          {section === 'Activity' && <ActivityPanel />}
        </div>
      </div>
    </div>
  );
}
