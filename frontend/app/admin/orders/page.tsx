'use client';

import { Fragment, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Loader2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import type { Order } from '@/lib/adapters';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatINR, formatDateTime } from '@/lib/format';

const STATUSES: Order['status'][] = [
  'pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled',
];

const STATUS_TONE: Record<Order['status'], 'warning' | 'info' | 'success' | 'danger'> = {
  pending: 'warning',
  paid: 'info',
  packed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
};

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | Order['status']>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: adminApi.orders.list,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order['status'] }) =>
      adminApi.orders.updateStatus(id, status),
    onSuccess: (updated) => {
      toast.success(`Order ${updated.invoiceNumber} → ${updated.status}`);
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const filtered = useMemo(() => {
    let list = orders.data ?? [];
    if (filter !== 'all') list = list.filter((o) => o.status === filter);
    const term = q.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (o) =>
          o.invoiceNumber.toLowerCase().includes(term) ||
          o.address.name.toLowerCase().includes(term) ||
          o.address.pincode.includes(term)
      );
    }
    return list;
  }, [orders.data, q, filter]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-neutral-900 md:text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-neutral-600">Manage fulfilment and lifecycle across all orders.</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search invoice, customer, pincode..."
            className="w-full rounded-md border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>
        <div className="flex gap-1 rounded-md border border-neutral-200 bg-white p-1">
          {(['all', ...STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === s ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardBody className="px-0 py-0">
          {orders.isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-neutral-500">No orders.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">Invoice</th>
                    <th className="px-5 py-3 text-left font-semibold">Customer</th>
                    <th className="px-5 py-3 text-left font-semibold">Date</th>
                    <th className="px-5 py-3 text-left font-semibold">Items</th>
                    <th className="px-5 py-3 text-right font-semibold">Total</th>
                    <th className="px-5 py-3 text-left font-semibold">Status</th>
                    <th className="px-5 py-3 text-left font-semibold">Update</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <Fragment key={o.id}>
                      <tr
                        className="cursor-pointer border-t border-neutral-100 hover:bg-neutral-50"
                        onClick={() => setExpandedId(expandedId === o.id ? null : o.id)}
                      >
                        <td className="px-5 py-3 font-mono text-xs text-neutral-700">{o.invoiceNumber}</td>
                        <td className="px-5 py-3">
                          <p className="font-medium text-neutral-900">{o.address.name}</p>
                          <p className="text-xs text-neutral-500">{o.address.city}, {o.address.pincode}</p>
                        </td>
                        <td className="px-5 py-3 text-neutral-600">{formatDateTime(o.createdAt)}</td>
                        <td className="px-5 py-3 text-neutral-700">
                          {o.items.reduce((s, i) => s + i.quantity, 0)} pcs
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-neutral-900">{formatINR(o.totalPaise)}</td>
                        <td className="px-5 py-3">
                          <Badge variant={STATUS_TONE[o.status]}>{o.status}</Badge>
                        </td>
                        <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="relative">
                            <select
                              value={o.status}
                              disabled={updateStatus.isPending}
                              onChange={(e) => updateStatus.mutate({ id: o.id, status: e.target.value as Order['status'] })}
                              className="appearance-none rounded-md border border-neutral-300 bg-white py-1.5 pl-3 pr-8 text-xs font-medium focus:border-neutral-900 focus:outline-none"
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
                          </div>
                        </td>
                      </tr>
                      {expandedId === o.id && (
                        <tr className="border-t border-neutral-100 bg-neutral-50">
                          <td colSpan={7} className="px-5 py-4">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Items</p>
                                <ul className="space-y-1">
                                  {o.items.map((i) => (
                                    <li key={i.productId} className="flex justify-between text-xs text-neutral-700">
                                      <span>{i.productName} × {i.quantity}</span>
                                      <span className="font-semibold">{formatINR(i.unitPricePaise * i.quantity)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Ship to</p>
                                <p className="text-xs text-neutral-700">
                                  {o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ''}
                                  <br />
                                  {o.address.city}, {o.address.state} — {o.address.pincode}
                                  <br />
                                  Phone: {o.address.phone}
                                </p>
                                {o.tracking && (
                                  <p className="mt-2 text-xs text-neutral-600">
                                    AWB: <span className="font-mono font-semibold">{o.tracking.awbNumber}</span>{' '}
                                    ({o.tracking.courier})
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
