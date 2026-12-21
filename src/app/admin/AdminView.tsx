'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import {
  ArrowRight, Boxes, ClipboardList, Clock, House, Info, LogOut, Package,
  Pencil, Plus, Receipt, Settings, TrendingUp, Truck, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES, type Product } from '@/lib/products';
import { logout } from './actions';
import DeliveryPanel from './DeliveryPanel';
import ProductForm from './ProductForm';
import { cn, naira } from '@/lib/format';

type Section = 'Dashboard' | 'Products' | 'Customers' | 'Delivery' | 'Inventory' | 'Analytics' | 'Settings';

const NAV: { label: Section; icon: LucideIcon }[] = [
  { label: 'Dashboard', icon: House },
  { label: 'Products', icon: Package },
  { label: 'Customers', icon: Users },
  { label: 'Delivery', icon: Truck },
  { label: 'Inventory', icon: Boxes },
  { label: 'Analytics', icon: TrendingUp },
  { label: 'Settings', icon: Settings },
];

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

export default function AdminView() {
  const [section, setSection] = useState<Section>('Dashboard');
  const products = useProducts();
  const inStock = products.reduce((s, p) => s + p.stock, 0);

  const stats = [
    { icon: Package, value: String(products.length), label: 'Products', cls: 'bg-brand-50', ic: 'bg-brand-600 text-white' },
    { icon: Boxes, value: String(inStock), label: 'Units In Stock', cls: 'bg-[#eef1f6]', ic: 'text-[#1e3a6b]' },
    { icon: Clock, value: String(products.filter((p) => p.inStock && p.stock < 10).length), label: 'Running Low (under 10)', cls: 'bg-accent-100', ic: 'bg-accent-500 text-white' },
    { icon: Info, value: String(products.filter((p) => !p.inStock).length), label: 'Out of Stock', cls: 'bg-cream-2', ic: 'text-brand-800' },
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

              <p className="mt-7 rounded-2xl bg-white p-5 text-sm text-muted shadow-card">New orders appear under <b className="text-ink">Delivery</b>, where you can send them out and mark them delivered.</p>
            </>
          )}

          {section === 'Delivery' && <DeliveryPanel />}
          {(section === 'Products' || section === 'Inventory') && <ProductsTable />}
          {!['Dashboard', 'Delivery', 'Products', 'Inventory'].includes(section) && (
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
