'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Edit3, Trash2, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import type { Product } from '@/data/products';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatINR } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function AdminProductsPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);

  const products = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: adminApi.products.list,
  });

  const deleteProduct = useMutation({
    mutationFn: (id: number) => adminApi.products.delete(id),
    onSuccess: () => {
      toast.success('Product deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = useMemo(() => {
    const list = products.data ?? [];
    const term = q.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.hsnCode.includes(term) ||
        p.categoryName.toLowerCase().includes(term)
    );
  }, [products.data, q]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 md:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-neutral-600">{products.data?.length ?? 0} catalog items</p>
        </div>
        <Button onClick={() => setCreating(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New product
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, HSN, category..."
          className="w-full rounded-md border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-neutral-900 focus:outline-none"
        />
      </div>

      <Card>
        <CardBody className="px-0 py-0">
          {products.isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-neutral-500">No products match.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">Product</th>
                    <th className="px-5 py-3 text-left font-semibold">Category</th>
                    <th className="px-5 py-3 text-left font-semibold">HSN</th>
                    <th className="px-5 py-3 text-right font-semibold">Price</th>
                    <th className="px-5 py-3 text-right font-semibold">Stock</th>
                    <th className="px-5 py-3 text-left font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-t border-neutral-100">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-neutral-100">
                            {p.images[0] && (
                              <Image src={p.images[0]} alt={p.name} fill sizes="40px" className="object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-semibold text-neutral-900">{p.name}</p>
                            <p className="text-xs text-neutral-500">GST {p.gstRate}%</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-neutral-700">{p.categoryName}</td>
                      <td className="px-5 py-3 font-mono text-xs text-neutral-600">{p.hsnCode}</td>
                      <td className="px-5 py-3 text-right font-semibold text-neutral-900">{formatINR(p.pricePaise)}</td>
                      <td
                        className={cn(
                          'px-5 py-3 text-right font-semibold',
                          p.stockQty === 0 ? 'text-rose-600' : p.stockQty < 10 ? 'text-amber-600' : 'text-neutral-900'
                        )}
                      >
                        {p.stockQty}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={p.isActive ? 'success' : 'default'}>
                          {p.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditing(p)}
                            className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                            aria-label="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${p.name}"? This cannot be undone.`)) {
                                deleteProduct.mutate(Number(p.id));
                              }
                            }}
                            className="rounded-md p-2 text-neutral-500 hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Delete"
                            disabled={deleteProduct.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {(editing || creating) && (
        <ProductEditorDrawer
          product={editing}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={() => {
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
            qc.invalidateQueries({ queryKey: ['products'] });
          }}
        />
      )}
    </div>
  );
}

interface DrawerProps {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

const ProductEditorDrawer = ({ product, onClose, onSaved }: DrawerProps) => {
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.pricePaise / 100) : '');
  const [mrp, setMrp] = useState(product ? String(product.mrpPaise / 100) : '');
  const [stock, setStock] = useState(product ? String(product.stockQty) : '0');
  const [gst, setGst] = useState(product ? String(product.gstRate) : '18');
  const [hsn, setHsn] = useState(product?.hsnCode ?? '');
  const [imageUrls, setImageUrls] = useState(product?.images.join('\n') ?? '');
  const [active, setActive] = useState(product?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        description,
        price_paise: Math.round(Number(price) * 100),
        mrp_paise: Math.round(Number(mrp) * 100) || Math.round(Number(price) * 100),
        gst_rate: Number(gst),
        hsn_code: hsn,
        stock_qty: Number(stock),
        is_active: active,
        image_urls: imageUrls.split('\n').map((u) => u.trim()).filter(Boolean),
      };
      if (product) {
        await adminApi.products.update(Number(product.id), payload);
        toast.success(`Updated "${name}"`);
      } else {
        await adminApi.products.create(payload);
        toast.success(`Created "${name}"`);
      }
      onSaved();
      onClose();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } }; message?: string };
      toast.error(err.response?.data?.detail || err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button onClick={onClose} aria-label="Close" className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm" />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-neutral-900">{product ? 'Edit product' : 'New product'}</h2>
          <button onClick={onClose} className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <Field label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
          </Field>
          <Field label="Slug (URL)">
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated if empty" className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
          </Field>
          <Field label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (₹)">
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
            </Field>
            <Field label="MRP (₹)">
              <input type="number" value={mrp} onChange={(e) => setMrp(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
            </Field>
            <Field label="Stock">
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
            </Field>
            <Field label="GST %">
              <input type="number" value={gst} onChange={(e) => setGst(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
            </Field>
            <Field label="HSN code">
              <input value={hsn} onChange={(e) => setHsn(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
            </Field>
          </div>
          <Field label="Image URLs (one per line)">
            <textarea value={imageUrls} onChange={(e) => setImageUrls(e.target.value)} rows={3} placeholder="https://i.ibb.co/..." className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none" />
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded border-neutral-300" />
            Active (visible in storefront)
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-neutral-200 px-5 py-4">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</label>
    {children}
  </div>
);
