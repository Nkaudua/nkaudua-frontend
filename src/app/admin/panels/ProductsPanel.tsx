'use client';

import Image from 'next/image';
import { useCallback, useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { naira } from '@/lib/format';
import ProductForm, { type AdminProduct } from '../ProductForm';
import { Empty, Note } from './ui';
import { list, num, str, useAdminGet, type Obj } from './useAdmin';

/* Every product, including hidden ones, with its live stock. */
export default function ProductsPanel() {
  const products = useAdminGet<Obj>('/admin/products');
  const stock = useAdminGet<Obj>('/admin/inventory');
  const [form, setForm] = useState<{ product?: AdminProduct } | null>(null);
  const close = useCallback(() => setForm(null), []);

  const rows = useMemo<AdminProduct[]>(() => {
    const available = new Map(list(stock.data?.items).map((i) => [str(i, 'productId', 'id'), num(i, 'available')]));
    return list(products.data?.products).map((p) => ({
      id: str(p, 'id'),
      name: str(p, 'name'),
      description: str(p, 'description'),
      price: num(p, 'price_kobo') / 100,
      image: str(p, 'image_url'),
      active: p.active !== false,
      stock: available.get(str(p, 'id')) ?? 0,
    }));
  }, [products.data, stock.data]);

  const reload = () => {
    products.reload();
    stock.reload();
  };

  return (
    <>
      <div className="mb-3 flex justify-end">
        <button type="button" className="btn-green" onClick={() => setForm({})}><Plus size={16} /> Add product</button>
      </div>
      {form && <ProductForm product={form.product} onClose={close} onSaved={reload} />}
      <Note error={products.error || stock.error} expired={products.expired || stock.expired} />
      {products.loading && !products.data ? <p className="text-muted">Loading...</p> : !rows.length ? <Empty>No products yet. Add your first one.</Empty> : (
        <div className="overflow-x-auto rounded-[26px] bg-white shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">In the shop</th><th className="px-4 py-3">Edit</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-3">
                      <span className="relative size-10 flex-none overflow-hidden rounded-lg bg-cream">
                        {/^https:\/\/([a-z0-9-]+\.)*nkaudua\.com\//i.test(p.image) && <Image src={p.image} alt="" fill sizes="40px" className="object-cover" />}
                      </span>
                      <b className="font-semibold">{p.name}</b>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-bold text-brand-800">{naira(p.price)}</td>
                  <td className="px-4 py-2.5">{p.stock > 0 ? <span className="font-semibold">{p.stock}</span> : <span className="font-semibold text-danger">Out of stock</span>}</td>
                  <td className="px-4 py-2.5">{p.active ? 'Visible' : <span className="font-semibold text-muted">Hidden</span>}</td>
                  <td className="px-4 py-2.5">
                    <button type="button" aria-label={`Edit ${p.name}`} onClick={() => setForm({ product: p })} className="grid size-9 place-items-center rounded-lg text-brand-700 hover:bg-brand-50"><Pencil size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
