'use client';

import { naira } from '@/lib/format';
import { Note, Tile } from './ui';
import { num, useAdminGet, type Obj } from './useAdmin';

/* A quick look: today's sales, what needs attention. */
export default function DashboardPanel({ go }: { go: (section: 'Orders' | 'Stock') => void }) {
  const today = useAdminGet<Obj>('/admin/analytics?period=today');
  const stock = useAdminGet<Obj>('/admin/inventory');
  const orders = useAdminGet<Obj>('/admin/orders?limit=1');

  const counts = (orders.data?.counts ?? {}) as Record<string, number>;
  const money = (today.data?.money ?? {}) as Obj;
  const placed = num((today.data?.orders ?? {}) as Obj, 'placed');

  return (
    <>
      <Note error={today.error || stock.error || orders.error} expired={today.expired || stock.expired || orders.expired} />
      <div className="grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2">
        <Tile label="Orders today" value={String(placed)} />
        <Tile label="Net sales today" value={naira(num(money, 'netKobo') / 100)} tone="bg-[#eef1f6]" />
        <Tile label="Waiting for payment" value={String(counts.pending_payment ?? 0)} tone="bg-accent-100" />
        <Tile label="Refunds to send" value={String(counts.refund_due ?? 0)} tone="bg-cream-2" />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn-green" onClick={() => go('Orders')}>See orders</button>
        <button className="btn-outline" onClick={() => go('Stock')}>
          {num(stock.data, 'lowCount') ? `${num(stock.data, 'lowCount')} products running low` : 'Check stock'}
        </button>
      </div>
    </>
  );
}
