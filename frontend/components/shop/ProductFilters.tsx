'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { categories } from '@/data/categories';
import { Button } from '@/components/ui/Button';
import { SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ProductFiltersProps {
  totalCount: number;
}

export const ProductFilters = ({ totalCount }: ProductFiltersProps) => {
  const router = useRouter();
  const params = useSearchParams();
  const [isMobileOpen, setMobileOpen] = useState(false);

  const currentCategory = params.get('category') || '';
  const currentSort = params.get('sort') || '';
  const currentMin = params.get('minPrice') || '';
  const currentMax = params.get('maxPrice') || '';

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || value === '') next.delete(key);
    else next.set(key, value);
    router.replace(`/products?${next.toString()}`, { scroll: false });
  };

  const clearAll = () => {
    router.replace('/products', { scroll: false });
  };

  const hasFilters = useMemo(
    () => Boolean(currentCategory || currentSort || currentMin || currentMax),
    [currentCategory, currentSort, currentMin, currentMax]
  );

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-sm font-semibold text-neutral-900">Category</h4>
        <div className="space-y-2">
          <button
            onClick={() => setParam('category', null)}
            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
              !currentCategory ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-100'
            }`}
          >
            <span>All categories</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setParam('category', c.slug)}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                currentCategory === c.slug
                  ? 'bg-neutral-900 text-white'
                  : 'hover:bg-neutral-100'
              }`}
            >
              <span>{c.name}</span>
              <span className="text-xs opacity-60">{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-neutral-900">Price (₹)</h4>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={currentMin ? Number(currentMin) / 100 : ''}
            onChange={(e) =>
              setParam('minPrice', e.target.value ? String(Number(e.target.value) * 100) : null)
            }
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            value={currentMax ? Number(currentMax) / 100 : ''}
            onChange={(e) =>
              setParam('maxPrice', e.target.value ? String(Number(e.target.value) * 100) : null)
            }
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-neutral-900">Sort by</h4>
        <select
          value={currentSort}
          onChange={(e) => setParam('sort', e.target.value || null)}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
        >
          <option value="">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {hasFilters && (
        <Button onClick={clearAll} variant="outline" size="sm" className="w-full">
          Clear filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between lg:mb-0 lg:hidden">
        <p className="text-sm text-neutral-600">{totalCount} products</p>
        <Button variant="outline" size="sm" onClick={() => setMobileOpen(true)} className="gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <aside className="hidden lg:block lg:w-64 lg:flex-shrink-0">
        <div className="sticky top-24 rounded-xl border border-neutral-200 bg-white p-5">
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-neutral-900">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </h3>
          <FiltersContent />
        </div>
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            className="absolute left-0 top-0 h-full w-80 max-w-full overflow-y-auto bg-white p-5"
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 hover:bg-neutral-100"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FiltersContent />
          </motion.aside>
        </div>
      )}
    </>
  );
};
