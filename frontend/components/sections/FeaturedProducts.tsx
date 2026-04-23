import Link from 'next/link';
import { products } from '@/data/products';
import { ProductCard } from '@/components/ui/ProductCard';

export const FeaturedProducts = () => {
  const featured = products.filter((product) => product.isActive).slice(0, 4);

  return (
    <section className="bg-neutral-50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-neutral-900 md:text-4xl">Featured Products</h2>
            <p className="mt-3 text-neutral-600">Best-performing props chosen by studios across India.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-neutral-900 hover:underline">
            Browse catalog
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
