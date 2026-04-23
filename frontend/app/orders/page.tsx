'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Package } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatINR, formatDate } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const statusVariants = {
  pending: { label: 'Pending', class: 'bg-amber-100 text-amber-900' },
  paid: { label: 'Paid', class: 'bg-blue-100 text-blue-900' },
  packed: { label: 'Packed', class: 'bg-indigo-100 text-indigo-900' },
  shipped: { label: 'Shipped', class: 'bg-violet-100 text-violet-900' },
  delivered: { label: 'Delivered', class: 'bg-green-100 text-green-900' },
  cancelled: { label: 'Cancelled', class: 'bg-rose-100 text-rose-900' },
} as const;

export default function OrdersPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && !user) router.push('/login?redirect=/orders');
  }, [isHydrated, user, router]);

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: ordersApi.list,
    enabled: !!user,
  });

  if (!isHydrated || isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center pt-24">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
          <Package className="h-10 w-10 text-neutral-400" />
        </div>
        <h1 className="mb-2 text-3xl font-bold text-neutral-900">No orders yet</h1>
        <p className="mb-8 text-neutral-600">Your order history will show here once you place your first order.</p>
        <Link href="/products"><Button size="lg">Browse products</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <h1 className="mb-8 text-3xl font-bold text-neutral-900 md:text-4xl">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => {
          const status = statusVariants[order.status] ?? statusVariants.pending;
          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-xl border border-neutral-200 bg-white p-5 transition hover:shadow-md"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-neutral-500">Order {order.invoiceNumber}</p>
                  <p className="text-sm text-neutral-700">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={status.class}>{status.label}</Badge>
                  <span className="text-lg font-bold text-neutral-900">{formatINR(order.totalPaise)}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto">
                {order.items.slice(0, 4).map((item) => (
                  <div key={item.productId} className="flex items-center gap-2">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md bg-neutral-100">
                      {item.image && (
                        <Image src={item.image} alt={item.productName} fill className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-neutral-500">Qty {item.quantity}</p>
                    </div>
                  </div>
                ))}
                {order.items.length > 4 && (
                  <p className="flex-shrink-0 text-sm text-neutral-500">+{order.items.length - 4} more</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
