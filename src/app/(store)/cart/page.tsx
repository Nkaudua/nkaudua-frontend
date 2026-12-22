'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import QtyStepper from '@/components/QtyStepper';
import { useCart } from '@/context/CartContext';
import { useMarketCatalog } from '@/components/market/MarketCatalog';
import { MARKET_SERVICE_FEE } from '@/components/market/prices';
import { naira } from '@/lib/format';

export default function CartPage() {
  const { ready, lines, count, subtotal, market, marketTotal, setMarketQty, removeMarket, setQty, remove, clear } = useCart();

  const { priceFor, unitPrice } = useMarketCatalog();
  const unpriced = market.filter((m) => !m.unit || priceFor(m.name, m.unit) === undefined);
  const fee = market.length ? MARKET_SERVICE_FEE : 0;

  if (!ready) return <div className="min-h-[50vh]" />;

  if (!lines.length && !market.length) {
    return (
      <div className="container-ff py-16">
        <div className="panel mx-auto max-w-[520px] py-14 text-center">
          <span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700">
            <ShoppingCart size={28} />
          </span>
          <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
          <p className="mt-2 text-muted">Fresh chicken is just a few clicks away.</p>
          <Link href="/shop" className="btn-orange mt-6 rounded-[10px]">
            Start Shopping <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-ff grid grid-cols-[minmax(0,1fr)_360px] items-start gap-[26px] pb-[60px] pt-8 max-[900px]:grid-cols-1">
      <section className="panel" aria-label="Cart items">
        <div className="flex items-center justify-between border-b border-line pb-3.5">
          <h1 className="text-[19px] font-extrabold">Your Cart ({count})</h1>
          <button type="button" onClick={clear} className="inline-flex items-center gap-1 text-sm font-bold text-danger">
            Clear Cart <ArrowRight size={14} />
          </button>
        </div>

        {lines.map(({ id, qty, product: p }) => (
          <div key={id} className="grid grid-cols-[84px_1fr_auto] items-center gap-4 border-b border-line py-[18px] last:border-0 max-sm:grid-cols-[64px_1fr]">
            <Link href={`/product/${id}`} className="relative h-[72px] w-[84px] overflow-hidden rounded-[10px] max-sm:h-14 max-sm:w-16">
              <Image src={p.image} alt={p.name} fill sizes="84px" className="object-cover" />
            </Link>
            <div>
              <h2 className="text-[15px] font-bold">
                <Link href={`/product/${id}`}>{p.name}</Link>
              </h2>
              <p className="mb-2 mt-0.5 text-[13.5px] font-semibold text-brand-700">
                {naira(p.price)} / {p.unit}
              </p>
              {(!p.inStock || qty > p.stock) && <p className="mb-2 text-[13px] font-semibold text-danger">{p.inStock ? `Only ${p.stock} left` : 'Out of stock: remove to check out'}</p>}
              <QtyStepper size="sm" value={qty} onChange={(n) => setQty(id, n)} label={`Quantity of ${p.name}`} />
            </div>
            <div className="flex flex-col items-end gap-3.5 max-sm:col-span-full max-sm:flex-row max-sm:justify-between">
              <button type="button" aria-label={`Remove ${p.name}`} onClick={() => remove(id)} className="p-0.5 text-[#b3aca2] hover:text-danger">
                <Trash2 size={17} />
              </button>
              <span className="text-base font-extrabold">{naira(p.price * qty)}</span>
            </div>
          </div>
        ))}

        {market.length > 0 && (
          <div className={lines.length ? 'mt-2 border-t-2 border-line pt-4' : 'pt-4'}>
            <h2 className="text-[16px] font-extrabold">From your market list</h2>
            <p className="mt-0.5 text-[13px] text-muted">These come from your market list at our set prices.</p>
            {market.map((m, i) => {
              const each = unitPrice(m);
              return (
                <div key={`${m.name}-${m.unit ?? ''}`} className="flex items-center gap-4 border-b border-line py-4 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold">{m.name}</p>
                    <p className="mb-2 mt-0.5 text-[13.5px] font-semibold text-brand-700">
                      {each ? `${naira(each)}${m.unit ? ` per ${m.unit.toLowerCase()}` : ''}` : 'No set price yet'}
                      {priceFor(m.name, m.unit) === undefined && each ? ' (your estimate)' : ''}
                    </p>
                    {m.note && <p className="mb-2 text-[13px] text-muted">{m.note}</p>}
                    <QtyStepper size="sm" value={m.qty} onChange={(n) => setMarketQty(i, n)} label={`Quantity of ${m.name}`} />
                  </div>
                  <div className="flex flex-col items-end gap-3.5">
                    <button type="button" aria-label={`Remove ${m.name}`} onClick={() => removeMarket(i)} className="p-0.5 text-[#b3aca2] hover:text-danger">
                      <Trash2 size={17} />
                    </button>
                    <span className="text-base font-extrabold">{each ? naira(each * m.qty) : '—'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <aside className="panel sticky top-[150px]" aria-label="Order summary">
        <h2 className="mb-2 text-[17px] font-extrabold">Order Summary</h2>
        {lines.length > 0 && (
          <div className="flex justify-between py-2 text-[14.5px]">
            <span>Store products</span>
            <b>{naira(subtotal)}</b>
          </div>
        )}
        {market.length > 0 && (
          <div className="flex justify-between py-2 text-[14.5px]">
            <span>Market list</span>
            <b>{naira(marketTotal)}</b>
          </div>
        )}
        {fee > 0 && (
          <div className="flex justify-between py-2 text-[14.5px]">
            <span>Service fee</span>
            <b>{naira(fee)}</b>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-3 text-[19px] font-extrabold">
          <span>Total</span>
          <span>{naira(subtotal + marketTotal + fee)}</span>
        </div>
        <p className="mt-2 text-[13px] text-muted">The final total is confirmed when you place your order.</p>
        {unpriced.length > 0 && (
          <p role="status" className="mt-3 rounded-lg bg-accent-100 px-3 py-2 text-[13px] font-semibold">
            No set price for {unpriced.map((m) => m.name).join(', ')}. Remove {unpriced.length > 1 ? 'them' : 'it'} to check out.
          </p>
        )}
        {unpriced.length ? (
          <button type="button" disabled className="btn-orange mt-[18px] h-12 w-full">
            Proceed to Checkout <ArrowRight size={16} />
          </button>
        ) : (
          <Link href="/checkout" className="btn-orange mt-[18px] h-12 w-full">
            Proceed to Checkout <ArrowRight size={16} />
          </Link>
        )}
        <Link href="/shop" className="link-green mt-3.5 flex justify-center text-sm">
          Continue Shopping
        </Link>
      </aside>
    </div>
  );
}
