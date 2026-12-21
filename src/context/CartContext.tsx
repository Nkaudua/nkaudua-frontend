'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useProducts } from '@/context/ProductsContext';
import type { Product } from '@/lib/products';

interface CartItem {
  id: string;
  qty: number;
}

export interface CartLine extends CartItem {
  product: Product;
}

interface CartApi {
  ready: boolean;
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  notify: (message: string) => void;
}

const CartContext = createContext<CartApi | null>(null);
const KEY = 'nk_cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const products = useProducts();
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load once on the client, then persist on every change.
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const notify = useCallback((message: string) => {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const add = useCallback(
    (id: string, qty = 1) => {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      if (!p.inStock) return notify(`${p.name} is out of stock`);
      const have = items.find((i) => i.id === id)?.qty ?? 0;
      if (have + qty > p.stock) return notify(`Only ${p.stock} of ${p.name} left`);
      setItems((prev) => {
        const row = prev.find((i) => i.id === id);
        return row ? prev.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) : [...prev, { id, qty }];
      });
      notify(`${p.name} added to cart`);
    },
    [notify, products, items],
  );

  const setQty = useCallback((id: string, qty: number) => {
    const stock = products.find((p) => p.id === id)?.stock || 1;
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, stock)) } : i)));
  }, [products]);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartApi>(() => {
    const lines = items
      .map((i) => ({ ...i, product: products.find((p) => p.id === i.id) }))
      .filter((l): l is CartLine => Boolean(l.product));
    return {
      ready,
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.product.price, 0),
      add,
      setQty,
      remove,
      clear,
      notify,
    };
  }, [items, products, ready, add, setQty, remove, clear, notify]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-2.5 rounded-xl bg-brand-900 px-[18px] py-3 text-sm font-semibold text-white shadow-lift transition duration-200 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        <Check size={18} />
        <span>{toast}</span>
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
