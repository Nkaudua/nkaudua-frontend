import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-ff py-20 text-center">
      <h1 className="text-3xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-muted">The page you are looking for doesn&apos;t exist or has moved.</p>
      <Link href="/shop" className="btn-orange mt-6">Go to Shop</Link>
    </div>
  );
}
