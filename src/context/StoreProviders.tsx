import AutoRefresh from '@/components/AutoRefresh';
import { CartProvider } from '@/context/CartContext';
import { ProductsProvider } from '@/context/ProductsContext';
import { loadProducts } from '@/lib/catalog';

/* For store and admin pages only. Keep it out of the root layout: that would put
   the product list into the public coming-soon page. */
export default async function StoreProviders({ children }: { children: React.ReactNode }) {
  return (
    <ProductsProvider products={await loadProducts()}>
      <CartProvider>{children}</CartProvider>
      <AutoRefresh seconds={15} />
    </ProductsProvider>
  );
}
