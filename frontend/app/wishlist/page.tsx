'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const clear = useWishlistStore((s) => s.clear);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
          <Heart className="h-10 w-10 text-neutral-400" />
        </div>
        <h1 className="mb-2 text-3xl font-bold text-neutral-900">Your wishlist is empty</h1>
        <p className="mb-8 text-neutral-600">
          Save your favorite props here for later.
        </p>
        <Link href="/products">
          <Button size="lg">Browse products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-neutral-900 md:text-4xl">
          Wishlist ({items.length})
        </h1>
        <Button variant="ghost" onClick={clear} size="sm">
          Clear all
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
