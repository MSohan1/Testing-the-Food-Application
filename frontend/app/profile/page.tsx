'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, User as UserIcon, Package, MapPin, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/authStore';
import { addressesApi } from '@/lib/api';
import { addressSchema, type AddressInput } from '@/lib/validators';

export default function ProfilePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const logout = useAuthStore((s) => s.logout);

  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    if (isHydrated && !user) router.push('/login?redirect=/profile');
  }, [isHydrated, user, router]);

  const { data: addresses = [], isLoading: isLoadingAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressesApi.list,
    enabled: !!user,
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
  });

  const saveAddress = useMutation({
    mutationFn: (data: AddressInput) => addressesApi.add(data),
    onSuccess: () => {
      toast.success('Address saved successfully');
      qc.invalidateQueries({ queryKey: ['addresses'] });
      setShowAddressForm(false);
      reset();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteAddress = useMutation({
    mutationFn: (id: string) => addressesApi.remove(id),
    onSuccess: () => {
      toast.success('Address deleted');
      qc.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setDefaultAddress = useMutation({
    mutationFn: (id: string) => addressesApi.setDefault(id),
    onSuccess: () => {
      toast.success('Default address updated');
      qc.invalidateQueries({ queryKey: ['addresses'] });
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

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-24 md:px-6 md:pt-32">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 md:text-4xl">My Account</h1>
          <p className="mt-2 text-neutral-600">Manage your profile, orders, and addresses.</p>
        </div>
        <Button variant="outline" onClick={() => logout()}>Log out</Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Sidebar / Quick Links */}
        <div className="space-y-4">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                <UserIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-neutral-900">{user.name}</p>
                <p className="text-sm text-neutral-500">{user.email}</p>
              </div>
            </div>
            {user.role === 'admin' && (
              <div className="mt-4 border-t border-neutral-100 pt-4">
                <Link href="/admin" className="text-sm font-medium text-blue-600 hover:underline">
                  Go to Admin Dashboard &rarr;
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
            <Link href="/orders" className="flex items-center justify-between p-4 hover:bg-neutral-50 transition">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-neutral-500" />
                <span className="font-medium text-neutral-900">My Orders</span>
              </div>
              <span className="text-neutral-400">&rarr;</span>
            </Link>
            <div className="h-px bg-neutral-100" />
            <div className="flex items-center justify-between p-4 bg-neutral-50 border-l-2 border-neutral-900">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-neutral-900" />
                <span className="font-medium text-neutral-900">Saved Addresses</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Addresses */}
        <div className="md:col-span-2 space-y-6">
          <section className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-neutral-900">Address Book</h2>
              {!showAddressForm && (
                <Button size="sm" onClick={() => setShowAddressForm(true)}>+ Add New</Button>
              )}
            </div>

            {isLoadingAddresses ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
              </div>
            ) : showAddressForm ? (
              <form onSubmit={handleSubmit((data) => saveAddress.mutate(data))} className="grid gap-4 sm:grid-cols-2 rounded-lg border border-neutral-200 p-5 bg-neutral-50">
                <div className="sm:col-span-2">
                  <h3 className="mb-4 font-semibold text-neutral-900">Add New Address</h3>
                </div>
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
                <div className="sm:col-span-2 flex gap-3 mt-2">
                  <Button type="submit" disabled={saveAddress.isPending}>
                    {saveAddress.isPending ? 'Saving...' : 'Save address'}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setShowAddressForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : addresses.length === 0 ? (
              <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center">
                <MapPin className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
                <p className="text-neutral-600">You haven't saved any addresses yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {addresses.map((a) => (
                  <div key={a.id} className="relative flex flex-col gap-3 rounded-lg border border-neutral-200 p-5 transition hover:border-neutral-300 sm:flex-row sm:items-start sm:justify-between">
                    <div className="text-sm">
                      <p className="mb-1 font-bold text-neutral-900">
                        {a.name}
                        {a.isDefault && (
                          <Badge className="ml-2 bg-green-100 text-green-800 border-green-200 text-[10px]">
                            Default
                          </Badge>
                        )}
                      </p>
                      <p className="text-neutral-600">{a.phone}</p>
                      <p className="mt-2 text-neutral-700">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                      <p className="text-neutral-700">{a.city}, {a.state} - {a.pincode}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                      {!a.isDefault && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-xs"
                          disabled={setDefaultAddress.isPending}
                          onClick={() => setDefaultAddress.mutate(a.id)}
                        >
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Set Default
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        disabled={deleteAddress.isPending}
                        onClick={() => {
                          if (confirm('Delete this address?')) deleteAddress.mutate(a.id);
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
