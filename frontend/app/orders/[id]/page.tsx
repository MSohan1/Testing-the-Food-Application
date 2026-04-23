'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Download, Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatINR, formatDateTime } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';

const stages = [
  { key: 'pending', label: 'Placed', icon: Clock },
  { key: 'paid', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'packed', label: 'Packed', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const statusOrder = ['pending', 'paid', 'packed', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && !user) router.push(`/login?redirect=/orders/${orderId}`);
  }, [isHydrated, user, router, orderId]);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.get(orderId),
    enabled: !!user,
  });

  if (!isHydrated || isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center pt-24">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <Link href="/orders" className="mt-4 inline-block text-neutral-700 underline">Back to orders</Link>
      </div>
    );
  }

  const currentStageIdx = statusOrder.indexOf(order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <Link href="/orders" className="mb-4 inline-block text-sm text-neutral-600 hover:underline">← Back to orders</Link>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">{order.invoiceNumber}</h1>
          <p className="mt-1 text-sm text-neutral-600">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => toast.success('Invoice download coming soon')}
        >
          <Download className="h-4 w-4" /> Invoice PDF
        </Button>
      </div>

      {order.status !== 'cancelled' && (
        <section className="mb-8 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-neutral-500">Shipment Progress</h2>
          <div className="relative flex items-center justify-between">
            <div className="absolute left-5 right-5 top-5 h-0.5 bg-neutral-200">
              <div
                className="h-full bg-green-600 transition-all"
                style={{ width: `${(currentStageIdx / (stages.length - 1)) * 100}%` }}
              />
            </div>
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const done = idx <= currentStageIdx;
              return (
                <div key={stage.key} className="relative z-10 flex flex-col items-center">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-green-600 text-white' : 'bg-neutral-200 text-neutral-400'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className={`mt-2 text-xs font-medium ${done ? 'text-neutral-900' : 'text-neutral-500'}`}>{stage.label}</p>
                </div>
              );
            })}
          </div>
          {order.tracking && (
            <div className="mt-6 rounded-lg bg-blue-50 p-4 text-sm">
              <p className="font-semibold text-blue-900">Tracking: {order.tracking.awbNumber}</p>
              <p className="text-blue-800">Courier: {order.tracking.courier}</p>
              <a href={order.tracking.trackingUrl} target="_blank" rel="noopener" className="mt-1 inline-block text-xs text-blue-700 hover:underline">
                Track on {order.tracking.courier} →
              </a>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Items</h2>
            <ul className="divide-y divide-neutral-100">
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-neutral-100">
                    {item.image && <Image src={item.image} alt={item.productName} fill className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-neutral-900">{item.productName}</p>
                    <p className="text-sm text-neutral-500">Qty: {item.quantity}</p>
                    <p className="text-xs text-neutral-500">GST: {item.gstRate}%</p>
                  </div>
                  <p className="font-semibold">{formatINR(item.unitPricePaise * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="mb-3 text-lg font-semibold">Shipping Address</h2>
            <div className="text-sm text-neutral-700">
              <p className="font-semibold">{order.address.name}</p>
              <p>{order.address.phone}</p>
              <p>{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}</p>
              <p>{order.address.city}, {order.address.state} - {order.address.pincode}</p>
            </div>
          </section>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Price Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd>{formatINR(order.subtotalPaise)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-600">GST</dt><dd>{formatINR(order.gstPaise)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-600">Shipping</dt><dd>{order.shippingPaise === 0 ? 'Free' : formatINR(order.shippingPaise)}</dd></div>
            {order.discountPaise > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>Discount {order.couponCode && `(${order.couponCode})`}</dt>
                <dd>-{formatINR(order.discountPaise)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
              <dt className="font-semibold">Total Paid</dt>
              <dd className="font-bold">{formatINR(order.totalPaise)}</dd>
            </div>
          </dl>
          <Badge className="mt-4 w-full justify-center" variant="success">Payment successful</Badge>
        </div>
      </div>
    </div>
  );
}
