'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Ticket, Copy, Check, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatINR } from '@/lib/format';

interface Coupon {
  code: string;
  discountType: 'flat' | 'pct';
  discountValue: number;
  minOrderPaise: number;
  isActive: boolean;
  usageCount: number;
}

const seedCoupons: Coupon[] = [
  { code: 'WELCOME10', discountType: 'pct', discountValue: 10, minOrderPaise: 100000, isActive: true, usageCount: 42 },
  { code: 'STUDIO500', discountType: 'flat', discountValue: 50000, minOrderPaise: 500000, isActive: true, usageCount: 12 },
  { code: 'FIRST', discountType: 'pct', discountValue: 15, minOrderPaise: 200000, isActive: true, usageCount: 89 },
];

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>(seedCoupons);
  const [copied, setCopied] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Coupon>({
    code: '',
    discountType: 'pct',
    discountValue: 10,
    minOrderPaise: 100000,
    isActive: true,
    usageCount: 0,
  });

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 1500);
  };

  const handleToggle = (code: string) => {
    setCoupons((list) =>
      list.map((c) => (c.code === code ? { ...c, isActive: !c.isActive } : c))
    );
    toast.success('Coupon updated');
  };

  const handleDelete = (code: string) => {
    setCoupons((list) => list.filter((c) => c.code !== code));
    toast.success('Coupon removed');
  };

  const handleCreate = () => {
    if (!form.code.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    if (coupons.some((c) => c.code === form.code.toUpperCase())) {
      toast.error('Coupon code already exists');
      return;
    }
    setCoupons((list) => [...list, { ...form, code: form.code.toUpperCase() }]);
    setForm({ code: '', discountType: 'pct', discountValue: 10, minOrderPaise: 100000, isActive: true, usageCount: 0 });
    setShowForm(false);
    toast.success('Coupon created');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 md:text-3xl">Coupons</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Active promo codes and their usage performance.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} className="gap-2">
          <Plus className="h-4 w-4" />
          {showForm ? 'Cancel' : 'New coupon'}
        </Button>
      </header>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardBody className="grid gap-4 md:grid-cols-5">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Code
                </label>
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SUMMER20"
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm font-mono focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Type
                </label>
                <select
                  value={form.discountType}
                  onChange={(e) =>
                    setForm({ ...form, discountType: e.target.value as 'flat' | 'pct' })
                  }
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                >
                  <option value="pct">Percentage</option>
                  <option value="flat">Flat ₹</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Value {form.discountType === 'pct' ? '(%)' : '(₹)'}
                </label>
                <input
                  type="number"
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Min order (₹)
                </label>
                <input
                  type="number"
                  value={form.minOrderPaise / 100}
                  onChange={(e) =>
                    setForm({ ...form, minOrderPaise: Number(e.target.value) * 100 })
                  }
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <div className="flex items-end md:col-span-5">
                <Button onClick={handleCreate} className="ml-auto">
                  Create coupon
                </Button>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {coupons.map((c, i) => (
          <motion.div
            key={c.code}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.05 }}
          >
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between bg-gradient-to-br from-neutral-900 to-neutral-700 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <Ticket className="h-5 w-5" />
                  <span className="font-mono text-lg font-bold tracking-wider">{c.code}</span>
                </div>
                <button
                  onClick={() => handleCopy(c.code)}
                  className="rounded-md bg-white/10 p-1.5 hover:bg-white/20"
                  aria-label="Copy code"
                >
                  {copied === c.code ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              <CardBody className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-neutral-500">Discount</p>
                    <p className="text-xl font-bold text-neutral-900">
                      {c.discountType === 'pct'
                        ? `${c.discountValue}% off`
                        : `${formatINR(c.discountValue)} off`}
                    </p>
                  </div>
                  <Badge variant={c.isActive ? 'success' : 'default'}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Min order</span>
                  <span className="font-medium text-neutral-900">
                    {formatINR(c.minOrderPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Times used</span>
                  <span className="font-medium text-neutral-900">{c.usageCount}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => handleToggle(c.code)} className="flex-1">
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(c.code)}
                    aria-label="Delete coupon"
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        ))}
      </div>

      <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-900">
        Demo mode: coupon changes are session-only. Customers can still redeem WELCOME10,
        STUDIO500, and FIRST at checkout.
      </p>
    </div>
  );
}
