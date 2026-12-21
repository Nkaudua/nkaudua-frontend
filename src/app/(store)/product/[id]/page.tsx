import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import ProductDetail from './ProductDetail';
import ProductCard from '@/components/ProductCard';
import { loadProducts } from '@/lib/catalog';

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = (await loadProducts()).find((x) => x.id === id);
  return p ? { title: p.name, description: p.short } : { title: 'Product not found' };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const products = await loadProducts();
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  const more = related.length ? related : products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="container-ff">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 pb-4 pt-[22px] text-[13px] text-muted">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight size={14} />
        <Link href="/shop" className="hover:text-brand-700">Shop</Link>
        <ChevronRight size={14} />
        <span className="font-semibold text-ink" aria-current="page">{product.name}</span>
      </nav>

      <ProductDetail product={product} />

      <section className="pb-[60px] pt-10">
        <h2 className="mb-5 text-[22px] font-extrabold">You may also like</h2>
        <div className="grid grid-cols-4 gap-[22px] max-[1080px]:grid-cols-2 max-sm:gap-3">
          {more.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
