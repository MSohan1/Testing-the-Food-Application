'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Search, X } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { formatINR } from '@/lib/format';

export const SearchModal = () => {
  const isOpen = useUIStore((s) => s.isSearchOpen);
  const close = useUIStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, close]);

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const results = useMemo(() => {
    if (!query.trim()) return { products: [], categories: [] };
    const q = query.toLowerCase();
    return {
      products: products
        .filter(
          (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        )
        .slice(0, 5),
      categories: categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4">
              <Search className="h-5 w-5 text-neutral-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search props, categories..."
                className="flex-1 bg-transparent text-base text-neutral-900 placeholder-neutral-400 focus:outline-none"
              />
              <button
                onClick={close}
                className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              {!query.trim() && (
                <div className="space-y-3 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Popular categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        onClick={close}
                        className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {query.trim() && results.categories.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Categories
                  </p>
                  {results.categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/products?category=${c.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 rounded-lg p-2 hover:bg-neutral-50"
                    >
                      <div className="relative h-10 w-10 overflow-hidden rounded-md">
                        <Image src={c.image} alt={c.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900">{c.name}</p>
                        <p className="text-xs text-neutral-500">{c.count} items</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {query.trim() && results.products.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Products
                  </p>
                  {results.products.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 rounded-lg p-2 hover:bg-neutral-50"
                    >
                      <div className="relative h-12 w-12 overflow-hidden rounded-md">
                        <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-neutral-900">{p.name}</p>
                        <p className="text-xs text-neutral-500">{p.categoryName}</p>
                      </div>
                      <p className="text-sm font-semibold text-neutral-900">
                        {formatINR(p.pricePaise)}
                      </p>
                    </Link>
                  ))}
                </div>
              )}

              {query.trim() &&
                results.products.length === 0 &&
                results.categories.length === 0 && (
                  <div className="p-10 text-center text-sm text-neutral-500">
                    No results for &ldquo;{query}&rdquo;
                  </div>
                )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
