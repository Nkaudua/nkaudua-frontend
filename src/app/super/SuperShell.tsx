'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Boxes, ClipboardList, Crown, History, LayoutDashboard, ListChecks, LogOut, Package, ShieldCheck, TrendingUp, Truck, type LucideIcon } from 'lucide-react';
import { superLogout } from '../admin/actions';
import DeliveryPanel from '../admin/DeliveryPanel';
import ActivityPanel from '../admin/panels/ActivityPanel';
import AnalyticsPanel from '../admin/panels/AnalyticsPanel';
import MarketPanel from '../admin/panels/MarketPanel';
import OrdersPanel from '../admin/panels/OrdersPanel';
import OverviewPanel from '../admin/panels/OverviewPanel';
import ProductsPanel from '../admin/panels/ProductsPanel';
import StaffPanel from '../admin/panels/StaffPanel';
import StockPanel from '../admin/panels/StockPanel';
import { RailButton, railTab } from '../admin/RailTab';

const SECTIONS = ['Overview', 'Admins', 'Orders', 'Delivery', 'Products', 'Stock', 'Market list', 'Sales', 'Activity'] as const;
type Section = (typeof SECTIONS)[number];

const NAV: { label: Section; icon: LucideIcon }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Admins', icon: ShieldCheck },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Delivery', icon: Truck },
  { label: 'Products', icon: Package },
  { label: 'Stock', icon: Boxes },
  { label: 'Market list', icon: ListChecks },
  { label: 'Sales', icon: TrendingUp },
  { label: 'Activity', icon: History },
];

export default function SuperShell() {
  const [section, setSection] = useState<Section>('Overview');
  const Current = NAV.find((n) => n.label === section)!.icon;
  const go = (s: string) => SECTIONS.includes(s as Section) && setSection(s as Section);

  return (
    <div className="min-h-screen bg-[#ece8f0] p-3 max-sm:p-2">
      <div className="flex min-h-[calc(100vh-1.5rem)] gap-3 rounded-[34px] bg-white p-3 shadow-[0_20px_60px_-20px_rgba(60,4,81,0.35)] max-sm:min-h-[calc(100vh-1rem)] max-sm:gap-2 max-sm:rounded-[28px] max-sm:p-2">
        <aside className="sticky top-3 flex h-[calc(100vh-3.75rem)] w-[220px] flex-none flex-col items-stretch rounded-[30px] bg-[linear-gradient(180deg,#2e0340,#1a0225)] py-3.5 shadow-lg max-sm:top-2 max-sm:h-[calc(100vh-2.5rem)] max-sm:w-[122px] max-sm:rounded-[26px] max-sm:py-3">
          <Link href="/" aria-label="Ñkaudua home" className="ml-3 flex flex-none items-center gap-2.5 max-sm:ml-2 max-sm:gap-1.5">
            <span className="grid size-11 flex-none place-items-center rounded-full bg-white text-brand-700 max-sm:size-9"><Crown size={21} /></span>
            <span className="leading-tight text-white"><b className="block text-[15px] max-sm:text-[12px]">Ñkaudua</b><small className="text-[11px] text-white/70 max-sm:text-[10px]">Super Admin</small></span>
          </Link>
          <nav aria-label="Super admin" className="mt-4 flex min-h-0 w-full flex-1 flex-col items-stretch py-5">
            {NAV.map(({ label, icon: Icon }) => (
              <RailButton key={label} active={section === label} title={label} aria-label={label} onClick={() => setSection(label)}>
                <Icon size={20} className="flex-none" /> {label}
              </RailButton>
            ))}
          </nav>
          <button type="button" title="Logout" aria-label="Logout" onClick={() => superLogout()} className={railTab(false)}>
            <LogOut size={20} className="flex-none" /> Logout
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex h-14 items-center justify-between gap-3">
            <div className="flex h-12 max-w-[420px] min-w-0 flex-1 items-center gap-3 rounded-full bg-[#f3f1f5] px-5">
              <Current size={18} className="flex-none text-brand-700" />
              <h1 className="truncate text-base font-extrabold">{section}</h1>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-brand-700 px-3 py-1 text-xs font-bold text-white max-sm:hidden">Super Admin</span>
              <span className="grid size-11 place-items-center rounded-full bg-brand-700 font-bold text-white" aria-label="Signed in as super admin">S</span>
            </div>
          </header>

          <div className="mt-3 min-h-[calc(100%-4.25rem)] rounded-[28px] bg-[#f6f4f8] p-5 max-sm:rounded-[22px] max-sm:p-3">
            {section === 'Overview' && <OverviewPanel go={go} />}
            {section === 'Admins' && (
              <>
                <p className="mb-3 rounded-[20px] bg-white px-4 py-3 text-sm text-ink-2">Only you can add or remove admins. A new admin can sign in at <b>/admin/login</b> with their email code. Removing one ends their access within 12 hours.</p>
                <StaffPanel />
              </>
            )}
            {section === 'Orders' && <OrdersPanel />}
            {section === 'Delivery' && <DeliveryPanel />}
            {section === 'Products' && <ProductsPanel />}
            {section === 'Stock' && <StockPanel />}
            {section === 'Market list' && <MarketPanel />}
            {section === 'Sales' && <AnalyticsPanel />}
            {section === 'Activity' && <ActivityPanel />}
          </div>
        </div>
      </div>
    </div>
  );
}
