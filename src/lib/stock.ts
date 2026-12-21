import type { OrderLine } from './orders';
import type { Product } from './products';

/* Takes an order out of stock. Prices come from the catalogue, never from the browser. */
export function takeStock(products: Product[], wanted: { id: string; qty: number }[]): { products: Product[]; lines: OrderLine[] } | { error: string } {
  const totals = new Map<string, number>();
  for (const { id, qty } of wanted) {
    if (!Number.isInteger(qty) || qty < 1) return { error: 'Check the quantities in your cart.' };
    totals.set(id, (totals.get(id) ?? 0) + qty);
  }
  if (!totals.size) return { error: 'Your cart is empty.' };

  const lines: OrderLine[] = [];
  for (const [id, qty] of totals) {
    const p = products.find((x) => x.id === id);
    if (!p) return { error: 'Something in your cart is no longer sold. Remove it and try again.' };
    if (!p.inStock || p.stock < 1) return { error: `${p.name} is out of stock.` };
    if (qty > p.stock) return { error: `Only ${p.stock} of ${p.name} left.` };
    lines.push({ id, name: p.name, price: p.price, unit: p.unit, qty });
  }
  return {
    lines,
    products: products.map((p) => {
      const qty = totals.get(p.id);
      return qty ? { ...p, stock: p.stock - qty, inStock: p.stock - qty > 0 } : p;
    }),
  };
}
