'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, ArrowRight, Boxes, ClipboardList, Crown, History, ListChecks, LogOut, Users, Wallet, type LucideIcon } from 'lucide-react';
import { logout } from '../actions';
import { RailButton, railTab } from '../RailTab';
import { listMarket } from '../market-actions';
import { Chart } from '../panels/AnalyticsPanel';
import { Note } from '../panels/ui';
import { list, num, str, useAdminGet, when, type Obj } from '../panels/useAdmin';
import { cn, naira } from '@/lib/format';

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
] as const;
type Period = (typeof PERIODS)[number]['id'];

const kobo = (n: number) => naira(n / 100);
const card = 'rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]';

const STATUS: Record<string, string> = {
  pending_payment: 'Waiting for payment', confirmed: 'Confirmed', preparing: 'Preparing', out_for_delivery: 'On the way',
  delivered: 'Delivered', cancelled: 'Cancelled', refund_due: 'Refund to send',
};

function Stat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-[24px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
      <span className={cn('grid size-12 flex-none place-items-center rounded-2xl', tone)}><Icon size={22} /></span>
      <span className="min-w-0">
        <b className="block truncate text-xl font-extrabold tracking-tight">{value}</b>
        <span className="text-xs text-muted">{label}</span>
      </span>
    </div>
  );
}

function Section({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  return (
    <section className={card}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[15px] font-extrabold">{title}</h2>
        {href && <Link href={href} className="inline-flex items-center gap-1 text-xs font-bold text-brand-700">Open <ArrowRight size={13} /></Link>}
      </div>
      {children}
    </section>
  );
}

export default function SuperView() {
  const [period, setPeriod] = useState<Period>('7d');
  const sales = useAdminGet<Obj>(`/admin/analytics?period=${period}`);
  const orders = useAdminGet<Obj>('/admin/orders?limit=1');
  const stock = useAdminGet<Obj>('/admin/inventory?lowOnly=true');
  const staff = useAdminGet<Obj>('/admin/staff');
  const audit = useAdminGet<Obj>('/admin/audit?limit=6');
  const [unpriced, setUnpriced] = useState<{ total: number; missing: string[] } | null>(null);

  useEffect(() => {
    listMarket().then((r) => {
      if (!r.ok) return;
      const missing = r.rows.filter((x) => !Object.values(x.prices).some((p) => typeof p === 'number' && p > 0)).map((x) => x.name);
      setUnpriced({ total: r.rows.length, missing });
    }).catch(() => {});
  }, []);

  const money = (sales.data?.money ?? {}) as Obj;
  const o = (sales.data?.orders ?? {}) as Obj;
  const counts = (orders.data?.counts ?? {}) as Record<string, number>;
  const statusRows = Object.entries(counts).filter(([, v]) => typeof v === 'number');
  const maxCount = Math.max(1, ...statusRows.map(([, v]) => v));
  const low = list(stock.data?.items);
  const team = (() => {
    const found = Array.isArray(staff.data) ? staff.data : Object.values(staff.data ?? {}).find(Array.isArray);
    return ((found as unknown[]) ?? []).map((x) => (typeof x === 'string' ? x : str(x, 'email'))).filter(Boolean);
  })();
  const events = list(audit.data?.entries);
  const err = sales.error || orders.error || stock.error || staff.error || audit.error;
  const expired = sales.expired || orders.expired || stock.expired || staff.expired || audit.expired;

  return (
    <div className="min-h-screen bg-[#ece8f0] p-3 max-sm:p-2">
      <div className="flex min-h-[calc(100vh-1.5rem)] gap-3 rounded-[34px] bg-white p-3 shadow-[0_20px_60px_-20px_rgba(60,4,81,0.35)] max-sm:min-h-[calc(100vh-1rem)] max-sm:gap-2 max-sm:rounded-[28px] max-sm:p-2">
        <aside className="sticky top-3 flex h-[calc(100vh-3.75rem)] w-[64px] flex-none flex-col items-stretch rounded-[30px] bg-[linear-gradient(180deg,#52066c,#3d0451)] py-3.5 shadow-lg max-sm:top-2 max-sm:h-[calc(100vh-2.5rem)] max-sm:w-[54px] max-sm:rounded-[26px]">
          <Link href="/" aria-label="Ñkaudua home" className="mx-auto grid size-11 place-items-center rounded-full bg-white text-xl font-extrabold text-brand-700 max-sm:size-10">Ñ</Link>
          <nav className="mt-4 flex w-full flex-1 flex-col py-5">
            <RailButton active title="Super admin" aria-label="Super admin"><Crown size={20} /></RailButton>
            <Link href="/admin" title="Admin panel" aria-label="Admin panel" className={railTab(false)}><ClipboardList size={20} /></Link>
          </nav>
          <button type="button" title="Logout" aria-label="Logout" onClick={() => logout()} className={railTab(false)}><LogOut size={20} /></button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex h-14 items-center justify-between gap-3">
            <div className="flex h-12 max-w-[420px] min-w-0 flex-1 items-center gap-3 rounded-full bg-[#f3f1f5] px-5">
              <Crown size={18} className="flex-none text-brand-700" />
              <h1 className="truncate text-base font-extrabold">Super Admin</h1>
            </div>
            <span className="grid size-11 place-items-center rounded-full bg-brand-700 font-bold text-white" aria-label="Signed in as admin">A</span>
          </header>

          <div className="mt-3 space-y-4 rounded-[28px] bg-[#f6f4f8] p-5 max-sm:rounded-[22px] max-sm:p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold">Everything at a glance</p>
                <p className="text-xs text-muted">Sales, orders, stock, team and the market list in one place.</p>
              </div>
              <div role="tablist" className="flex gap-1.5 rounded-full bg-white p-1 shadow-sm">
                {PERIODS.map((p) => (
                  <button key={p.id} role="tab" aria-selected={period === p.id} onClick={() => setPeriod(p.id)} className={cn('rounded-full px-3.5 py-1.5 text-sm font-semibold', period === p.id ? 'bg-brand-700 text-white' : 'text-ink-2')}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <Note error={err} expired={expired} />

            <div className="grid grid-cols-4 gap-3 max-[1100px]:grid-cols-2 max-[440px]:grid-cols-1">
              <Stat icon={Wallet} label="Net sales" value={kobo(num(money, 'netKobo'))} tone="bg-brand-50 text-brand-700" />
              <Stat icon={ClipboardList} label="Orders placed" value={String(num(o, 'placed'))} tone="bg-[#eef1f6] text-[#3b4a6b]" />
              <Stat icon={Wallet} label="Average order" value={kobo(num(o, 'averageOrderKobo'))} tone="bg-cream-2 text-accent-600" />
              <Stat icon={AlertTriangle} label="Refunds to send" value={String(counts.refund_due ?? 0)} tone="bg-accent-100 text-accent-600" />
            </div>

            <div className="grid grid-cols-[1.6fr_1fr] gap-4 max-[1100px]:grid-cols-1">
              <Section title="Sales" href="/admin">
                {sales.loading && !sales.data ? <p className="text-sm text-muted">Loading...</p> : list(sales.data?.byDay).length ? <Chart days={list(sales.data?.byDay)} /> : <p className="text-sm text-muted">No sales in this period.</p>}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-2xl bg-[#f6f4f8] p-2.5"><b className="block text-sm">{kobo(num(money, 'onlineKobo'))}</b>Paid online</div>
                  <div className="rounded-2xl bg-[#f6f4f8] p-2.5"><b className="block text-sm">{kobo(num(money, 'cashKobo'))}</b>Cash</div>
                  <div className="rounded-2xl bg-[#f6f4f8] p-2.5"><b className="block text-sm">{kobo(num(money, 'refundedKobo'))}</b>Refunded</div>
                </div>
              </Section>

              <Section title="Orders by status" href="/admin">
                {orders.loading && !orders.data ? <p className="text-sm text-muted">Loading...</p> : !statusRows.length ? <p className="text-sm text-muted">No orders yet.</p> : (
                  <ul className="space-y-2.5">
                    {statusRows.map(([k, v]) => (
                      <li key={k}>
                        <div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{STATUS[k] ?? k}</span><b>{v}</b></div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#f1ecf4]"><div className={cn('h-full rounded-full', k === 'refund_due' || k === 'cancelled' ? 'bg-accent-500' : 'bg-brand-700')} style={{ width: `${(v / maxCount) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>

            <div className="grid grid-cols-3 gap-4 max-[1100px]:grid-cols-1">
              <Section title={`Low stock${low.length ? ` (${low.length})` : ''}`} href="/admin">
                {stock.loading && !stock.data ? <p className="text-sm text-muted">Loading...</p> : !low.length ? <p className="text-sm text-muted">Every product is well stocked.</p> : (
                  <ul className="space-y-2">
                    {low.slice(0, 6).map((it, i) => (
                      <li key={i} className="flex items-center justify-between gap-2 rounded-2xl bg-[#f6f4f8] px-3 py-2 text-sm">
                        <span className="flex min-w-0 items-center gap-2"><Boxes size={15} className="flex-none text-accent-600" /><span className="truncate font-semibold">{str(it, 'name')}</span></span>
                        <b className={cn('flex-none text-xs', it.outOfStock ? 'text-danger' : 'text-accent-600')}>{it.outOfStock ? 'Sold out' : `${num(it, 'available')} left`}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              <Section title="Market list" href="/admin">
                {!unpriced ? <p className="text-sm text-muted">Loading...</p> : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><ListChecks size={22} /></span>
                      <span><b className="block text-xl font-extrabold">{unpriced.total}</b><span className="text-xs text-muted">items on the list</span></span>
                    </div>
                    <p className={cn('mt-3 rounded-2xl px-3 py-2 text-sm font-semibold', unpriced.missing.length ? 'bg-accent-100' : 'bg-brand-50 text-brand-800')}>
                      {unpriced.missing.length ? `${unpriced.missing.length} without a price: ${unpriced.missing.slice(0, 4).join(', ')}${unpriced.missing.length > 4 ? '...' : ''}` : 'Every item has a price.'}
                    </p>
                  </>
                )}
              </Section>

              <Section title={`Team${team.length ? ` (${team.length})` : ''}`} href="/admin">
                {staff.loading && !staff.data ? <p className="text-sm text-muted">Loading...</p> : !team.length ? <p className="text-sm text-muted">No staff listed.</p> : (
                  <ul className="space-y-2">
                    {team.slice(0, 6).map((e) => (
                      <li key={e} className="flex items-center gap-2.5 rounded-2xl bg-[#f6f4f8] px-3 py-2 text-sm">
                        <span className="grid size-7 flex-none place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">{e[0]?.toUpperCase()}</span>
                        <span className="truncate font-semibold">{e}</span>
                      </li>
                    ))}
                    <li className="flex items-center gap-1.5 pt-1 text-xs text-muted"><Users size={13} /> Add or remove staff in the admin panel.</li>
                  </ul>
                )}
              </Section>
            </div>

            <Section title="Recent activity" href="/admin">
              {audit.loading && !audit.data ? <p className="text-sm text-muted">Loading...</p> : !events.length ? <p className="text-sm text-muted">Nothing recorded yet.</p> : (
                <ul className="divide-y divide-[#f1ecf4]">
                  {events.map((e, i) => (
                    <li key={i} className="flex items-start gap-3 py-2.5">
                      <span className="mt-0.5 grid size-8 flex-none place-items-center rounded-full bg-brand-50 text-brand-700"><History size={15} /></span>
                      <span className="min-w-0">
                        <p className="text-sm font-semibold">{str(e, 'summary') || `${str(e.actor, 'email')} ${str(e, 'action')}`}</p>
                        <p className="text-xs text-muted">{when(str(e, 'at'))} · {str(e, 'action')}</p>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
