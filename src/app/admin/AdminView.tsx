'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import {
  ArrowRight, Boxes, ClipboardList, Clock, House, Info, LogOut, Package,
  Pencil, Plus, Receipt, Settings, TrendingUp, Truck, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import { STATUSES, type Order, type OrderStatus } from '@/lib/orders';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES, type Product } from '@/lib/products';
import { logout, setOrderStatus } from './actions';
import ProductForm from './ProductForm';
import { cn, naira } from '@/lib/format';

type Section = 'Dashboard' | 'Products' | 'Orders' | 'Customers' | 'Delivery' | 'Inventory' | 'Analytics' | 'Settings';

const NAV: { label: Section; icon: LucideIcon }[] = [
  { label: 'Dashboard', icon: House },
  { label: 'Products', icon: Package },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Customers', icon: Users },
  { label: 'Delivery', icon: Truck },
  { label: 'Inventory', icon: Boxes },
  { label: 'Analytics', icon: TrendingUp },
  { label: 'Settings', icon: Settings },
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'bg-accent-100 text-accent-600 border-accent-500/30',
  Processing: 'bg-[#eaf0f8] text-[#3c5f8a] border-[#3c5f8a]/20',
  'Out for Delivery': 'bg-[#eaf0f8] text-[#3c5f8a] border-[#3c5f8a]/20',
  Delivered: 'bg-brand-50 text-brand-700 border-brand-600/25',
};

const DAY = 86_400_000;

/* Sales for each of the last 30 days, oldest first. */
function dailySales(orders: Order[]) {
  const today = new Date().setHours(0, 0, 0, 0);
  const days = new Array<number>(30).fill(0);
  for (const o of orders) {
    const ago = Math.round((today - new Date(o.createdAt).setHours(0, 0, 0, 0)) / DAY);
    if (ago >= 0 && ago < 30) days[29 - ago] += o.total;
  }
  return days;
}

function SalesChart({ orders }: { orders: Order[] }) {
  const series = dailySales(orders);
  const W = 520, H = 220, pad = { l: 40, r: 10, t: 10, b: 26 };
  const max = Math.max(10_000, ...series);
  const last = series.length - 1;
  const x = (i: number) => pad.l + (i / last) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Sales over the last 30 days: ${naira(series.reduce((s, v) => s + v, 0))} in total, ${naira(series[last])} today`}>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(max * f)} y2={y(max * f)} stroke="#eee6da" />
          <text x={pad.l - 6} y={y(max * f) + 3} textAnchor="end" fontSize="9" fill="#9a9a94">{f ? `${Math.round((max * f) / 1000)}k` : '0'}</text>
        </g>
      ))}
      <path d={`${line} L${x(last)},${H - pad.b} L${x(0)},${H - pad.b} Z`} fill="#8a1cb0" fillOpacity=".12" />
      <path d={line} fill="none" stroke="#8a1cb0" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last)} cy={y(series[last])} r="4" fill="#8a1cb0" stroke="#fff" strokeWidth="2" />
      <text x={x(0)} y={H - 6} fontSize="10" fill="#646a65">30 days ago</text>
      <text x={x(last)} y={H - 6} textAnchor="end" fontSize="10" fill="#646a65">Today</text>
    </svg>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const hue = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
  return (
    <span className="grid size-10 flex-none place-items-center rounded-full text-sm font-bold text-white" style={{ background: `hsl(${hue} 45% 42%)` }} aria-hidden>
      {initials}
    </span>
  );
}

function StatusPill({ status }: { status: OrderStatus }) {
  return <span className={cn('rounded-md border px-2 py-0.5 text-xs font-semibold', STATUS_STYLE[status])}>{status}</span>;
}

function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-line">
              <td className="px-4 py-3 font-bold">#{o.id}</td>
              <td className="px-4 py-3">
                {o.customer.name}
                <span className="block text-xs text-muted">{o.customer.phone} · {o.customer.address}</span>
                {o.customer.notes && <span className="block text-xs text-muted">Note: {o.customer.notes}</span>}
              </td>
              <td className="px-4 py-3 text-muted">{new Date(o.createdAt).toLocaleDateString('en-NG', { dateStyle: 'medium' })}</td>
              <td className="px-4 py-3">{o.lines.map((l) => <span key={l.id} className="block">{l.qty} × {l.name}</span>)}</td>
              <td className="px-4 py-3 font-bold text-brand-800">{naira(o.total)}</td>
              <td className="px-4 py-3">
                <select
                  aria-label={`Status of order ${o.id}`}
                  value={o.status}
                  onChange={async (e) => {
                    const result = await setOrderStatus(o.id, e.target.value);
                    if (result.error) window.alert(result.error);
                  }}
                  className={cn('cursor-pointer rounded-md border px-2 py-1.5 text-xs font-semibold outline-none', STATUS_STYLE[o.status])}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductsTable() {
  const products = useProducts();
  // null: closed. {}: adding. {product}: editing.
  const [form, setForm] = useState<{ product?: Product } | null>(null);
  const close = useCallback(() => setForm(null), []);

  return (
    <>
    <div className="mb-3 flex justify-end">
      <button type="button" className="btn-green" onClick={() => setForm({})}><Plus size={16} /> Add product</button>
    </div>
    {form && <ProductForm product={form.product} onClose={close} />}
    <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Stock</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Edit</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-t border-line">
              <td className="px-4 py-2.5">
                <span className="flex items-center gap-3">
                  <span className="relative size-10 overflow-hidden rounded-lg"><Image src={p.image} alt="" fill sizes="40px" className="object-cover" /></span>
                  <b className="font-semibold">{p.name}</b>
                </span>
              </td>
              <td className="px-4 py-2.5 text-muted">{CATEGORIES.find((c) => c.id === p.category)?.name}</td>
              <td className="px-4 py-2.5 font-bold text-brand-800">{naira(p.price)} / {p.unit}</td>
              <td className="px-4 py-2.5">
                {p.inStock ? <span className="font-semibold">{p.stock}</span> : <span className="font-semibold text-danger">Out of stock</span>}
              </td>
              <td className="px-4 py-2.5">{p.reviews ? `★ ${p.rating}` : 'New'}</td>
              <td className="px-4 py-2.5">
                <button type="button" aria-label={`Edit ${p.name}`} onClick={() => setForm({ product: p })} className="grid size-9 place-items-center rounded-lg text-brand-700 hover:bg-brand-50"><Pencil size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

export default function AdminView({ orders, ordersFailed }: { orders: Order[]; ordersFailed: boolean }) {
  const [section, setSection] = useState<Section>('Dashboard');
  const products = useProducts();
  const inStock = products.reduce((s, p) => s + p.stock, 0);

  const stats = [
    { icon: Wallet, value: naira(orders.reduce((s, o) => s + o.total, 0)), label: 'Order Value', cls: 'bg-brand-50', ic: 'bg-brand-600 text-white' },
    { icon: Receipt, value: String(orders.length), label: 'Total Orders', cls: 'bg-cream-2', ic: 'text-brand-800' },
    { icon: Clock, value: String(orders.filter((o) => o.status === 'Pending').length), label: 'Pending Orders', cls: 'bg-accent-100', ic: 'bg-accent-500 text-white' },
    { icon: Info, value: String(inStock), label: 'Units In Stock', cls: 'bg-[#eef1f6]', ic: 'text-[#1e3a6b]' },
  ];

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
          {ordersFailed && <p role="alert" className="mb-4 rounded-xl bg-accent-100 px-4 py-3 text-sm font-semibold">Orders could not be loaded. Trying again shortly.</p>}
          {section === 'Dashboard' && (
            <>
              <div className="grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2">
                {stats.map(({ icon: Icon, value, label, cls, ic }) => (
                  <div key={label} className={cn('rounded-2xl border border-black/[0.04] p-4', cls)}>
                    <span className={cn('mb-3 grid size-8 place-items-center rounded-lg', ic)}>
                      <Icon size={18} />
                    </span>
                    <p className="text-[22px] font-extrabold tracking-tight">{value}</p>
                    <p className="text-[13px] text-ink-2">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-6 max-[1180px]:grid-cols-1">
                <section className="rounded-2xl bg-white p-5 shadow-card">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[15px] font-extrabold">Sales Overview</h2>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs text-ink-2">
                      Last 30 Days
                    </span>
                  </div>
                  <SalesChart orders={orders} />
                </section>

                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[15px] font-extrabold">Recent Orders</h2>
                    <button type="button" onClick={() => setSection('Orders')} className="link-green text-sm">
                      View All <ArrowRight size={15} />
                    </button>
                  </div>
                  <ul className="space-y-3">
                    {orders.slice(0, 3).map((o) => (
                      <li key={o.id} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-card">
                        <Avatar name={o.customer.name} />
                        <span className="flex-1">
                          <b className="block text-sm">#{o.id}</b>
                          <span className="font-extrabold text-brand-800">{naira(o.total)}</span>
                        </span>
                        <StatusPill status={o.status} />
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}

          {section === 'Orders' && (orders.length ? <OrdersTable orders={orders} /> : <p className="rounded-2xl bg-white p-10 text-center text-muted shadow-card">No orders yet.</p>)}
          {(section === 'Products' || section === 'Inventory') && <ProductsTable />}
          {!['Dashboard', 'Orders', 'Products', 'Inventory'].includes(section) && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-card">
              <h2 className="text-lg font-extrabold">{section}</h2>
              <p className="mt-1 text-muted">This section will be built once the backend is connected.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
