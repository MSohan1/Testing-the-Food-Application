'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './Button';
import { Badge } from './Badge';
import type { Product } from '@/data/products';
import { formatINR, calculateDiscount } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard = ({ product, className }: ProductCardProps) => {
  const addToCart = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const inWishlist = useWishlistStore((s) => s.has(product.id));

  const discount = calculateDiscount(product.mrpPaise, product.pricePaise);

  const handleAdd = () => {
    addToCart(product, 1);
    toast.success(`Added ${product.name} to cart`);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
    toast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <motion.article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow',
        className
      )}
      whileHover={{ y: -6, boxShadow: '0 20px 40px -20px rgba(0,0,0,0.2)' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Link href={`/products/${product.slug}`} className="relative block h-64 w-full overflow-hidden bg-neutral-100">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.badge && (
          <div className="absolute left-3 top-3 z-10">
            <Badge variant="primary">{product.badge}</Badge>
          </div>
        )}
        {discount > 0 && (
          <div className="absolute right-3 top-3 z-10">
            <Badge className="bg-rose-600 text-white">-{discount}%</Badge>
          </div>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            handleWishlist();
          }}
          className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2 opacity-0 shadow-md backdrop-blur-sm transition-opacity group-hover:opacity-100"
          aria-label="Toggle wishlist"
        >
          <Heart
            className={cn(
              'h-4 w-4',
              inWishlist ? 'fill-rose-500 text-rose-500' : 'text-neutral-700'
            )}
          />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          {product.categoryName}
        </p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-base font-semibold text-neutral-900 hover:underline">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-xl font-bold text-neutral-900">
            {formatINR(product.pricePaise)}
          </span>
          {product.mrpPaise > product.pricePaise && (
            <span className="text-sm text-neutral-400 line-through">
              {formatINR(product.mrpPaise)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-neutral-500">
          <span className="font-medium text-amber-500">★ {product.rating}</span>
          <span>·</span>
          <span>{product.reviewCount} reviews</span>
          {product.stockQty < 10 && (
            <>
              <span>·</span>
              <span className="font-medium text-rose-600">Only {product.stockQty} left</span>
            </>
          )}
        </div>

        <Button
          onClick={handleAdd}
          disabled={product.stockQty === 0}
          size="sm"
          className="mt-3 w-full gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          {product.stockQty === 0 ? 'Out of stock' : 'Add to cart'}
        </Button>
      </div>
    </motion.article>
  );
};
