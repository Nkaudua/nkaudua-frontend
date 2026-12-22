'use client';

import { useState } from 'react';
import { cn, naira } from '@/lib/format';
import { Empty, Note, Tabs, Tile, input } from './ui';
import { list, num, str, useAdminGet, type Obj } from './useAdmin';

const PERIODS = [
  { id: 'today', label: 'Today' }, { id: 'yesterday', label: 'Yesterday' }, { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' }, { id: 'month', label: 'This month' }, { id: 'all', label: 'All time' }, { id: 'custom', label: 'Pick dates' },
] as const;
const kobo = (n: number) => naira(n / 100);

export function Chart({ days }: { days: Obj[] }) {
  if (!days.length) return null;
  const series = days.map((d) => num(d, 'netKobo') / 100);
  const W = 560, H = 200, pad = { l: 44, r: 10, t: 10, b: 24 };
  const max = Math.max(1000, ...series);
  const last = Math.max(1, series.length - 1);
  const x = (i: number) => pad.l + (i / last) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Net sales per day: ${naira(series.reduce((s, v) => s + v, 0))} in total`}>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(max * f)} y2={y(max * f)} stroke="#eee6da" />
          <text x={pad.l - 6} y={y(max * f) + 3} textAnchor="end" fontSize="9" fill="#9a9a94">{f ? `${Math.round((max * f) / 1000)}k` : '0'}</text>
        </g>
      ))}
      <path d={line} fill="none" stroke="#8a1cb0" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {series.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="#8a1cb0" />)}
      <text x={x(0)} y={H - 6} fontSize="10" fill="#646a65">{str(days[0], 'date')}</text>
      <text x={x(last)} y={H - 6} textAnchor="end" fontSize="10" fill="#646a65">{str(days[days.length - 1], 'date')}</text>
    </svg>
  );
}

export default function AnalyticsPanel() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['id']>('7d');
  const [dates, setDates] = useState({ from: '', to: '' });
  const query = period !== 'custom' ? `period=${period}` : dates.from && dates.to ? `from=${dates.from}&to=${dates.to}` : null;
  const { data, error, expired, loading } = useAdminGet<Obj>(query && `/admin/analytics?${query}`);

  const orders = (data?.orders ?? {}) as Obj;
  const money = (data?.money ?? {}) as Obj;
  const methods = Object.entries((orders.byPaymentMethod ?? {}) as Record<string, unknown>).filter(([, v]) => typeof v === 'number' || typeof v === 'object');
  const products = list(data?.topProducts);
  const areas = list(data?.topAreas);

  return (
    <>
      <Tabs tabs={[...PERIODS]} value={period} onChange={setPeriod} />
      {period === 'custom' && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          <label>From <input type="date" value={dates.from} onChange={(e) => setDates({ ...dates, from: e.target.value })} className={input} /></label>
          <label>To <input type="date" value={dates.to} onChange={(e) => setDates({ ...dates, to: e.target.value })} className={input} /></label>
        </div>
      )}
      <p className="mb-3 text-xs text-muted">Days are counted in Lagos time. Cash counts only once you press &quot;Cash collected&quot; on an order.</p>
      <Note error={error} expired={expired} />
      {!query ? <Empty>Pick two dates.</Empty> : loading && !data ? <p className="text-muted">Loading...</p> : data && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-3 max-[1000px]:grid-cols-2">
            <Tile label="Net sales" value={kobo(num(money, 'netKobo'))} tone="bg-brand-50" />
            <Tile label="Paid online" value={kobo(num(money, 'onlineKobo'))} tone="bg-[#eef1f6]" />
            <Tile label="Cash collected" value={kobo(num(money, 'cashKobo'))} tone="bg-cream-2" />
            <Tile label="Refunded" value={kobo(num(money, 'refundedKobo'))} tone="bg-accent-100" />
          </div>
          <div className="grid grid-cols-4 gap-3 max-[1000px]:grid-cols-2">
            <Tile label="Orders placed" value={String(num(orders, 'placed'))} />
            <Tile label="Value of orders placed" value={kobo(num(orders, 'placedValueKobo'))} />
            <Tile label="Average order" value={kobo(num(orders, 'averageOrderKobo'))} />
            <Tile label="Delivered" value={String(num(orders, 'delivered'))} />
            <Tile label="Cancelled" value={String(num(orders, 'cancelled'))} tone="bg-cream-2" />
            <Tile label="Cancelled, never paid" value={String(num(orders, 'cancelledUnpaid'))} tone="bg-cream-2" />
            <Tile label="Cancelled by an admin" value={String(num(orders, 'cancelledByAdmin'))} tone="bg-cream-2" />
            {methods.map(([k, v]) => <Tile key={k} label={k === 'pay_on_delivery' ? 'Pay on delivery orders' : k === 'paystack' ? 'Card / transfer orders' : k} value={String(typeof v === 'number' ? v : num(v, 'orders', 'count', 'placed'))} tone="bg-cream-2" />)}
          </div>
          <section className="rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
            <h2 className="mb-3 text-[15px] font-extrabold">Net sales per day</h2>
            {list(data.byDay).length ? <Chart days={list(data.byDay)} /> : <p className="text-sm text-muted">No sales in this period.</p>}
          </section>
          <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            <section className="rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <h2 className="mb-2 text-[15px] font-extrabold">Top products</h2>
              {products.length ? products.map((p, i) => <p key={i} className={cn('flex justify-between gap-3 border-b border-dashed border-line py-1.5 text-sm last:border-0')}><span>{str(p, 'name')} <small className="text-muted">× {num(p, 'quantity')}</small></span><b>{kobo(num(p, 'valueKobo'))}</b></p>) : <p className="text-sm text-muted">None yet.</p>}
            </section>
            <section className="rounded-[26px] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <h2 className="mb-2 text-[15px] font-extrabold">Top areas</h2>
              {areas.length ? areas.map((a, i) => <p key={i} className="flex justify-between gap-3 border-b border-dashed border-line py-1.5 text-sm last:border-0"><span>{str(a, 'area')} <small className="text-muted">{num(a, 'orders')} orders</small></span><b>{kobo(num(a, 'valueKobo'))}</b></p>) : <p className="text-sm text-muted">None yet.</p>}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
