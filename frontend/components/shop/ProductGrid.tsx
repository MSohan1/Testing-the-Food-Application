'use client';

import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api';
import { ProductCard } from '@/components/ui/ProductCard';
import { ProductFilters } from './ProductFilters';
import { Loader2, PackageOpen } from 'lucide-react';

export const ProductGrid = () => {
  const params = useSearchParams();
  const category = params.get('category') ?? undefined;
  const search = params.get('search') ?? undefined;
  const sort = (params.get('sort') as 'price-asc' | 'price-desc' | 'rating' | 'newest' | null) ?? undefined;
  const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : undefined;
  const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined;

  const { data: allProducts, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => productsApi.list({ limit: 100 }),
  });

  // Client-side filter/sort to match existing ProductFilters behaviour
  const products = (() => {
    if (!allProducts) return [];
    let list = [...allProducts];

    if (category) {
      list = list.filter((p) => p.categoryName.toLowerCase() === category.toLowerCase()
        || p.categoryId === category);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    if (minPrice !== undefined) list = list.filter((p) => p.pricePaise >= minPrice);
    if (maxPrice !== undefined) list = list.filter((p) => p.pricePaise <= maxPrice);

    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.pricePaise - b.pricePaise); break;
      case 'price-desc': list.sort((a, b) => b.pricePaise - a.pricePaise); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
    }
    return list;
  })();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 lg:flex-row lg:gap-8 lg:py-12">
      <ProductFilters totalCount={products.length} />

      <div className="flex-1">
        <div className="mb-6 hidden items-center justify-between lg:flex">
          <p className="text-sm text-neutral-600">{products.length} products</p>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
          </div>
        ) : products && products.length > 0 ? (
          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
            }}
          >
            {products.map((p) => (
              <motion.div
                key={p.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <PackageOpen className="mb-3 h-12 w-12 text-neutral-300" />
            <p className="mb-1 text-lg font-semibold text-neutral-900">No products found</p>
            <p className="text-sm text-neutral-500">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};
