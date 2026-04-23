'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatINR } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { useEffect } from 'react';

export const CartDrawer = () => {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQuantity);
  const remove = useCartStore((s) => s.removeItem);
  const subtotal = useCartStore((s) => s.getSubtotalPaise());

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-neutral-900">
                Your Cart ({items.length})
              </h2>
              <button
                onClick={close}
                className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
                  <ShoppingBag className="h-8 w-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900">Cart is empty</h3>
                <p className="mb-6 text-sm text-neutral-500">
                  Start adding props to your shoot kit
                </p>
                <Link href="/products" onClick={close}>
                  <Button>Browse products</Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <ul className="space-y-4">
                    {items.map((item) => (
                      <motion.li
                        key={item.product.id}
                        layout
                        className="flex gap-3 rounded-lg border border-neutral-200 p-3"
                      >
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-neutral-100">
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <Link
                              href={`/products/${item.product.slug}`}
                              onClick={close}
                              className="line-clamp-2 text-sm font-medium text-neutral-900 hover:underline"
                            >
                              {item.product.name}
                            </Link>
                            <p className="text-xs text-neutral-500">
                              {formatINR(item.product.pricePaise)} ea
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-md border border-neutral-200">
                              <button
                                onClick={() =>
                                  updateQty(item.product.id, item.quantity - 1)
                                }
                                className="p-1.5 hover:bg-neutral-100"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-6 text-center text-sm font-medium">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQty(item.product.id, item.quantity + 1)
                                }
                                disabled={item.quantity >= item.product.stockQty}
                                className="p-1.5 hover:bg-neutral-100 disabled:opacity-30"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              onClick={() => remove(item.product.id)}
                              className="text-rose-600 hover:text-rose-700"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-neutral-200 px-5 py-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Subtotal</span>
                    <span className="text-lg font-semibold text-neutral-900">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <p className="mb-4 text-xs text-neutral-500">
                    Taxes and shipping calculated at checkout
                  </p>
                  <div className="flex gap-2">
                    <Link href="/cart" onClick={close} className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Cart
                      </Button>
                    </Link>
                    <Link href="/checkout" onClick={close} className="flex-1">
                      <Button className="w-full">Checkout</Button>
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
