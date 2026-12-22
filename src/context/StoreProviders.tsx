import AutoRefresh from '@/components/AutoRefresh';
import { CartProvider } from '@/context/CartContext';
import { ProductsProvider } from '@/context/ProductsContext';
import { MarketCatalogProvider } from '@/components/market/MarketCatalog';
import { loadProducts } from '@/lib/catalog';
import { loadMarketCatalog } from '@/lib/market-load';

/* For store and admin pages only. Keep it out of the root layout: that would put
   the product list into the public coming-soon page. */
export default async function StoreProviders({ children }: { children: React.ReactNode }) {
  const [products, market] = await Promise.all([loadProducts(), loadMarketCatalog()]);
  return (
    <MarketCatalogProvider catalog={market}>
      <ProductsProvider products={products}>
        <CartProvider>{children}</CartProvider>
        <AutoRefresh seconds={60} />
      </ProductsProvider>
    </MarketCatalogProvider>
  );
}
