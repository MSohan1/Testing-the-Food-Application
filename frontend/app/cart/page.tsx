'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/format';
import { Button } from '@/components/ui/Button';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQuantity);
  const remove = useCartStore((s) => s.removeItem);
  const subtotal = useCartStore((s) => s.getSubtotalPaise());

  const estimatedShipping = subtotal >= 200000 ? 0 : 9900;
  const estimatedTotal = subtotal + estimatedShipping;

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
          <ShoppingBag className="h-10 w-10 text-neutral-400" />
        </div>
        <h1 className="mb-2 text-3xl font-bold text-neutral-900">Your cart is empty</h1>
        <p className="mb-8 text-neutral-600">
          Looks like you haven&apos;t added any props yet. Let&apos;s fix that.
        </p>
        <Link href="/products">
          <Button size="lg">Browse products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <h1 className="mb-8 text-3xl font-bold text-neutral-900 md:text-4xl">
        Shopping Cart ({items.length})
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <motion.div
              key={item.product.id}
              layout
              className="flex gap-4 rounded-xl border border-neutral-200 bg-white p-4 md:p-5"
            >
              <Link
                href={`/products/${item.product.slug}`}
                className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100 md:h-32 md:w-32"
              >
                <Image
                  src={item.product.images[0]}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-neutral-500">
                    {item.product.categoryName}
                  </p>
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="line-clamp-2 text-base font-semibold text-neutral-900 hover:underline md:text-lg"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-neutral-500">
                    {formatINR(item.product.pricePaise)} each
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center rounded-md border border-neutral-300">
                    <button
                      onClick={() => updateQty(item.product.id, item.quantity - 1)}
                      className="p-2 hover:bg-neutral-100"
                      aria-label="Decrease"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stockQty}
                      className="p-2 hover:bg-neutral-100 disabled:opacity-30"
                      aria-label="Increase"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-neutral-900">
                      {formatINR(item.product.pricePaise * item.quantity)}
                    </span>
                    <button
                      onClick={() => remove(item.product.id)}
                      className="text-rose-600 hover:text-rose-700"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-neutral-900">Order Summary</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-600">Subtotal</dt>
                <dd className="font-medium">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-600">Shipping (est.)</dt>
                <dd className="font-medium">
                  {estimatedShipping === 0 ? (
                    <span className="text-green-700">Free</span>
                  ) : (
                    formatINR(estimatedShipping)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
                <dt className="font-semibold">Estimated Total</dt>
                <dd className="font-bold">{formatINR(estimatedTotal)}</dd>
              </div>
              <p className="pt-1 text-xs text-neutral-500">
                GST calculated at checkout based on shipping address.
              </p>
            </dl>
            <Link href="/checkout" className="mt-5 block">
              <Button className="w-full gap-2" size="lg">
                Checkout <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link
              href="/products"
              className="mt-3 block text-center text-sm text-neutral-600 hover:text-neutral-900"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
