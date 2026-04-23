import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductGrid } from '@/components/shop/ProductGrid';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shop All Props',
  description: 'Browse hyper-realistic food props for photography, film, and restaurant displays.',
};

export default function ProductsPage() {
  return (
    <div className="pt-20">
      <section className="bg-gradient-to-b from-neutral-50 to-white py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-3xl font-bold text-neutral-900 md:text-4xl">All Products</h1>
          <p className="mt-2 text-neutral-600">
            Studio-grade food props built to last across hundreds of shoots.
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
          </div>
        }
      >
        <ProductGrid />
      </Suspense>
    </div>
  );
}
