'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Minus,
  Plus,
  ShoppingCart,
  Heart,
  Shield,
  Truck,
  RotateCcw,
  ChevronRight,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatINR, formatDate, calculateDiscount } from '@/lib/format';
import type { Product } from '@/data/products';
import { reviewsApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';

interface ProductDetailProps {
  product: Product;
}

export const ProductDetail = ({ product }: ProductDetailProps) => {
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openDrawer);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const inWishlist = useWishlistStore((s) => s.has(product.id));
  const user = useAuthStore((s) => s.user);

  const qc = useQueryClient();
  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', product.id],
    queryFn: () => reviewsApi.list(product.id),
  });

  const addReview = useMutation({
    mutationFn: () =>
      reviewsApi.add({ product_id: Number(product.id), rating: reviewRating, comment: reviewComment }),
    onSuccess: () => {
      toast.success('Review posted');
      setReviewComment('');
      qc.invalidateQueries({ queryKey: ['reviews', product.id] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const discount = calculateDiscount(product.mrpPaise, product.pricePaise);

  const handleAdd = () => {
    addToCart(product, qty);
    toast.success(`Added ${qty} × ${product.name}`);
    openCart();
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    window.location.href = '/checkout';
  };

  return (
    <div className="pt-20">
      <nav className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-4 text-sm text-neutral-500 md:px-6">
        <Link href="/" className="hover:text-neutral-900">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-neutral-900">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-neutral-900">{product.name}</span>
      </nav>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 md:px-6 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-4">
          <motion.div
            key={activeImage}
            className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {product.images[activeImage] && (
              <Image
                src={product.images[activeImage]}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            )}
            {product.badge && (
              <Badge className="absolute left-4 top-4" variant="primary">
                {product.badge}
              </Badge>
            )}
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    activeImage === i ? 'border-neutral-900' : 'border-transparent'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm uppercase tracking-wide text-neutral-500">
              {product.categoryName}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-neutral-900 md:text-4xl">
              {product.name}
            </h1>
            {(product.rating > 0 || reviews.length > 0) && (
              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i <= Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-300'
                      }`}
                    />
                  ))}
                  {product.rating > 0 && (
                    <span className="ml-1 text-sm font-medium">{product.rating}</span>
                  )}
                </div>
                <span className="text-sm text-neutral-500">· {reviews.length} reviews</span>
              </div>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-neutral-900">
              {formatINR(product.pricePaise)}
            </span>
            {product.mrpPaise > product.pricePaise && (
              <>
                <span className="text-lg text-neutral-400 line-through">
                  {formatINR(product.mrpPaise)}
                </span>
                <Badge className="bg-green-100 text-green-900">Save {discount}%</Badge>
              </>
            )}
          </div>
          <p className="text-xs text-neutral-500">
            Inclusive of all taxes · {product.gstRate}% GST
            {product.hsnCode ? ` · HSN ${product.hsnCode}` : ''}
          </p>

          <p className="text-neutral-700">{product.longDescription || product.description}</p>

          <div className="flex items-center gap-2">
            {product.stockQty > 0 ? (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                In stock
                {product.stockQty < 10 && ` · Only ${product.stockQty} left`}
              </span>
            ) : (
              <span className="text-sm font-medium text-rose-600">Out of stock</span>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center rounded-lg border border-neutral-300">
              <button
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                className="p-3 hover:bg-neutral-100"
                aria-label="Decrease"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-12 text-center font-medium">{qty}</span>
              <button
                onClick={() => setQty((v) => Math.min(product.stockQty, v + 1))}
                disabled={qty >= product.stockQty}
                className="p-3 hover:bg-neutral-100 disabled:opacity-30"
                aria-label="Increase"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              onClick={handleAdd}
              disabled={product.stockQty === 0}
              size="lg"
              className="flex-1 gap-2"
            >
              <ShoppingCart className="h-5 w-5" /> Add to cart
            </Button>
            <Button
              onClick={handleBuyNow}
              disabled={product.stockQty === 0}
              variant="outline"
              size="lg"
            >
              Buy now
            </Button>
            <Button
              onClick={() => toggleWishlist(product)}
              variant="ghost"
              size="lg"
              aria-label="Wishlist"
            >
              <Heart
                className={`h-5 w-5 ${
                  inWishlist ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </Button>
          </div>

          <div className="grid gap-3 rounded-lg border border-neutral-200 p-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-neutral-700" />
              <div>
                <p className="text-xs font-semibold">Free Shipping</p>
                <p className="text-xs text-neutral-500">On orders ₹2000+</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-neutral-700" />
              <div>
                <p className="text-xs font-semibold">2-Year Warranty</p>
                <p className="text-xs text-neutral-500">Manufacturer</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="h-5 w-5 text-neutral-700" />
              <div>
                <p className="text-xs font-semibold">Sealed Quality</p>
                <p className="text-xs text-neutral-500">Inspected in India</p>
              </div>
            </div>
          </div>

          {Object.keys(product.specs).length > 0 && (
            <div className="rounded-lg border border-neutral-200 p-5">
              <h3 className="mb-3 font-semibold">Specifications</h3>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 border-b border-neutral-100 pb-2">
                    <dt className="text-neutral-500">{k}</dt>
                    <dd className="font-medium text-neutral-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <section className="border-t border-neutral-200 bg-neutral-50 py-12">
        <div className="mx-auto max-w-4xl px-4 md:px-6">
          <h2 className="mb-6 text-2xl font-bold text-neutral-900">Reviews ({reviews.length})</h2>

          {user ? (
            <div className="mb-8 rounded-xl border border-neutral-200 bg-white p-5">
              <p className="mb-3 font-semibold">Write a review</p>
              <div className="mb-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    onClick={() => setReviewRating(i)}
                    aria-label={`${i} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        i <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="w-full rounded-md border border-neutral-300 p-3 text-sm focus:border-neutral-900 focus:outline-none"
              />
              <Button
                onClick={() => addReview.mutate()}
                disabled={!reviewComment.trim() || addReview.isPending}
                className="mt-3"
                size="sm"
              >
                {addReview.isPending ? 'Posting...' : 'Post review'}
              </Button>
            </div>
          ) : (
            <p className="mb-6 rounded-lg border border-dashed border-neutral-300 p-4 text-center text-sm text-neutral-600">
              <Link href="/login" className="font-semibold text-neutral-900 underline">
                Sign in
              </Link>{' '}
              to write a review.
            </p>
          )}

          <div className="space-y-4">
            {reviews.length === 0 && (
              <p className="text-center text-sm text-neutral-500">
                No reviews yet. Be the first!
              </p>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{r.userName}</p>
                    {r.isVerified && (
                      <Badge variant="success" className="text-[10px]">Verified buyer</Badge>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500">{formatDate(r.createdAt)}</p>
                </div>
                <div className="mb-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-neutral-700">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
