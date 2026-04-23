'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, ShieldCheck, Tag, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { addressesApi, ordersApi } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { computeGST, computeShipping, pincodeToStateCode } from '@/lib/gst';
import { addressSchema, type AddressInput } from '@/lib/validators';
import type { Address, Order } from '@/lib/adapters';

// Hardcoded coupons (no backend coupon system yet)
const COUPONS: Record<string, { type: 'flat' | 'pct'; value: number; min: number }> = {
  WELCOME10: { type: 'pct', value: 10, min: 100000 },
  STUDIO500: { type: 'flat', value: 50000, min: 500000 },
  FIRST: { type: 'pct', value: 15, min: 200000 },
};

type Step = 'address' | 'payment' | 'success';

export default function CheckoutPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  const [step, setStep] = useState<Step>('address');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPaise: number } | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressesApi.list,
    enabled: !!user,
  });

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
    if (addresses.length === 0 && user) setShowAddressForm(true);
  }, [addresses, selectedAddressId, user]);

  useEffect(() => {
    if (isHydrated && !user) router.push('/login?redirect=/checkout');
  }, [isHydrated, user, router]);

  useEffect(() => {
    if (items.length === 0 && step !== 'success' && isHydrated) router.push('/cart');
  }, [items.length, step, router, isHydrated]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
  const stateCode = selectedAddress ? pincodeToStateCode(selectedAddress.pincode) : 'OTHER';
  const lines = items.map((i) => ({ pricePaise: i.product.pricePaise, quantity: i.quantity, gstRate: i.product.gstRate }));
  const gst = computeGST(lines, stateCode);
  const shipping = computeShipping(gst.subtotalPaise);
  const discount = appliedCoupon?.discountPaise ?? 0;
  const total = gst.subtotalPaise + gst.gstPaise + shipping - discount;

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AddressInput>({ resolver: zodResolver(addressSchema) });

  const saveAddress = useMutation({
    mutationFn: (data: AddressInput) => addressesApi.add(data),
    onSuccess: (addr) => {
      toast.success('Address saved');
      qc.invalidateQueries({ queryKey: ['addresses'] });
      setSelectedAddressId(addr.id);
      setShowAddressForm(false);
      reset();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const applyCoupon = () => {
    const coupon = COUPONS[couponCode.toUpperCase()];
    if (!coupon) { toast.error('Invalid coupon code'); return; }
    if (gst.subtotalPaise < coupon.min) {
      toast.error(`Minimum order ₹${coupon.min / 100} required`);
      return;
    }
    const discountPaise = coupon.type === 'flat'
      ? coupon.value
      : Math.round((gst.subtotalPaise * coupon.value) / 100);
    setAppliedCoupon({ code: couponCode.toUpperCase(), discountPaise });
    toast.success(`Coupon applied: -${formatINR(discountPaise)}`);
  };

  const placeOrder = useMutation({
    mutationFn: async () => {
      if (!selectedAddressId) throw new Error('Select an address');
      return ordersApi.create({
        address_id: Number(selectedAddressId),
        items: items.map((i) => ({ product_id: Number(i.product.id), quantity: i.quantity })),
        coupon_code: appliedCoupon?.code,
      });
    },
    onSuccess: (order) => {
      setPlacedOrder(order);
      setStep('success');
      clearCart();
      qc.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isHydrated || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center pt-24">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (step === 'success' && placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
        </motion.div>
        <h1 className="mt-6 text-3xl font-bold text-neutral-900">Order placed successfully</h1>
        <p className="mt-2 text-neutral-600">
          Your invoice has been generated. We&apos;ll ship within 24-48 hours.
        </p>
        <p className="mt-1 text-sm text-neutral-500">Invoice: {placedOrder.invoiceNumber}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={`/orders/${placedOrder.id}`}>
            <Button size="lg">View order</Button>
          </Link>
          <Link href="/products">
            <Button size="lg" variant="outline">Continue shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <h1 className="mb-8 text-3xl font-bold text-neutral-900 md:text-4xl">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Address */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-sm font-bold text-white">1</div>
              <h2 className="text-lg font-semibold text-neutral-900">Shipping Address</h2>
            </div>
            {addresses.length > 0 && !showAddressForm && (
              <div className="space-y-3">
                {addresses.map((a) => (
                  <label
                    key={a.id}
                    className={`flex cursor-pointer gap-3 rounded-lg border-2 p-4 transition ${
                      selectedAddressId === a.id ? 'border-neutral-900 bg-neutral-50' : 'border-neutral-200'
                    }`}
                  >
                    <input type="radio" name="address" checked={selectedAddressId === a.id} onChange={() => setSelectedAddressId(a.id)} className="mt-1" />
                    <div className="flex-1 text-sm">
                      <p className="font-semibold text-neutral-900">{a.name} {a.isDefault && <Badge className="ml-2 text-[10px]">Default</Badge>}</p>
                      <p className="text-neutral-700">{a.phone}</p>
                      <p className="text-neutral-600">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                      <p className="text-neutral-600">{a.city}, {a.state} - {a.pincode}</p>
                    </div>
                  </label>
                ))}
                <Button variant="outline" size="sm" onClick={() => setShowAddressForm(true)}>+ Add new address</Button>
              </div>
            )}
            {showAddressForm && (
              <form onSubmit={handleSubmit((data) => saveAddress.mutate(data))} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Full name</label>
                  <input {...register('name')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Phone</label>
                  <input {...register('phone')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Pincode</label>
                  <input {...register('pincode')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.pincode && <p className="mt-1 text-xs text-rose-600">{errors.pincode.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Address line 1</label>
                  <input {...register('line1')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.line1 && <p className="mt-1 text-xs text-rose-600">{errors.line1.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Address line 2 <span className="text-neutral-400">(optional)</span></label>
                  <input {...register('line2')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">City</label>
                  <input {...register('city')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">State</label>
                  <input {...register('state')} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
                  {errors.state && <p className="mt-1 text-xs text-rose-600">{errors.state.message}</p>}
                </div>
                <div className="sm:col-span-2 flex gap-3">
                  <Button type="submit" disabled={saveAddress.isPending}>
                    {saveAddress.isPending ? 'Saving...' : 'Save address'}
                  </Button>
                  {addresses.length > 0 && (
                    <Button type="button" variant="ghost" onClick={() => setShowAddressForm(false)}>Cancel</Button>
                  )}
                </div>
              </form>
            )}
          </section>

          {/* Payment */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-sm font-bold text-white">2</div>
              <h2 className="text-lg font-semibold text-neutral-900">Payment</h2>
            </div>
            <div className="rounded-lg bg-blue-50 p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold text-blue-900">
                <ShieldCheck className="h-4 w-4" /> Secured by Razorpay
              </p>
              <p className="mt-1 text-blue-800">UPI, Cards, Net Banking &amp; Wallets · 128-bit SSL encrypted</p>
              <p className="mt-2 text-xs text-blue-700">
                Demo mode: clicking &quot;Pay now&quot; will save your order directly.
              </p>
            </div>
          </section>

          {/* Items */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <h3 className="mb-3 font-semibold text-neutral-900">Items ({items.length})</h3>
            <ul className="divide-y divide-neutral-100">
              {items.map((i) => (
                <li key={i.product.id} className="flex gap-3 py-3">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md">
                    <Image src={i.product.images[0]} alt={i.product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-neutral-900">{i.product.name}</p>
                    <p className="text-neutral-500">Qty: {i.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatINR(i.product.pricePaise * i.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Order Summary */}
        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h3 className="mb-4 text-lg font-semibold">Order Summary</h3>
            <div className="mb-4">
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-md bg-green-50 p-3 text-sm">
                  <span className="flex items-center gap-2 font-medium text-green-900">
                    <Tag className="h-4 w-4" /> {appliedCoupon.code}
                  </span>
                  <button onClick={() => setAppliedCoupon(null)} className="text-xs text-green-700 hover:underline">Remove</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm uppercase focus:border-neutral-900 focus:outline-none"
                  />
                  <Button size="sm" variant="outline" onClick={applyCoupon} disabled={!couponCode}>Apply</Button>
                </div>
              )}
              <p className="mt-2 text-xs text-neutral-500">Try: WELCOME10, STUDIO500, FIRST</p>
            </div>

            <dl className="space-y-2 border-t border-neutral-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd>{formatINR(gst.subtotalPaise)}</dd></div>
              {gst.isInterState ? (
                <div className="flex justify-between"><dt className="text-neutral-600">IGST</dt><dd>{formatINR(gst.igstPaise)}</dd></div>
              ) : (
                <>
                  <div className="flex justify-between"><dt className="text-neutral-600">CGST</dt><dd>{formatINR(gst.cgstPaise)}</dd></div>
                  <div className="flex justify-between"><dt className="text-neutral-600">SGST</dt><dd>{formatINR(gst.sgstPaise)}</dd></div>
                </>
              )}
              <div className="flex justify-between"><dt className="text-neutral-600">Shipping</dt><dd>{shipping === 0 ? <span className="text-green-700">Free</span> : formatINR(shipping)}</dd></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700"><dt>Discount</dt><dd>-{formatINR(discount)}</dd></div>
              )}
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="font-bold">{formatINR(total)}</dd>
              </div>
            </dl>

            {selectedAddress && (
              <div className="mt-4 rounded-md bg-neutral-50 p-3 text-xs text-neutral-700">
                <p className="mb-1 flex items-center gap-1 font-semibold"><MapPin className="h-3 w-3" /> Delivering to</p>
                <p>{selectedAddress.name}, {selectedAddress.city} - {selectedAddress.pincode}</p>
              </div>
            )}

            <Button
              onClick={() => placeOrder.mutate()}
              disabled={!selectedAddressId || placeOrder.isPending || items.length === 0}
              size="lg"
              className="mt-5 w-full"
            >
              {placeOrder.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
              ) : (
                `Pay ${formatINR(total)}`
              )}
            </Button>
            <p className="mt-3 text-center text-xs text-neutral-500">
              By placing this order you agree to our Terms of Service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
