'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  IndianRupee,
  TrendingUp,
  Truck,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { adminApi } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatINR, formatDateTime } from '@/lib/format';

const STATUS_TONE: Record<string, 'warning' | 'info' | 'success' | 'danger' | 'default'> = {
  pending: 'warning',
  paid: 'info',
  packed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
};

export default function AdminDashboardPage() {
  const analytics = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: adminApi.analytics,
  });
  const orders = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: adminApi.orders.list,
  });

  if (analytics.isLoading || orders.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  const data = analytics.data!;
  const recentOrders = (orders.data ?? []).slice(0, 6);

  const kpis = [
    {
      label: 'Total orders',
      value: data.totalOrders.toLocaleString('en-IN'),
      icon: ShoppingBag,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Total revenue',
      value: formatINR(data.totalRevenuePaise),
      icon: IndianRupee,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Average order',
      value: formatINR(data.avgOrderPaise),
      icon: TrendingUp,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Pending shipments',
      value: data.pendingShipments.toLocaleString('en-IN'),
      icon: Truck,
      tone: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-neutral-900 md:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-neutral-600">Live snapshot of your PropStudio storefront.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Card>
                <CardBody className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">{kpi.label}</p>
                    <p className="mt-2 text-2xl font-bold text-neutral-900">{kpi.value}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${kpi.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Revenue (last 7 days)</CardTitle>
            <Badge variant="default">{formatINR(data.totalRevenuePaise)}</Badge>
          </CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueByDay.map((d) => ({ ...d, revenue: d.revenuePaise / 100 }))}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0a0a0a" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#0a0a0a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#737373" fontSize={11} />
                  <YAxis stroke="#737373" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#0a0a0a" strokeWidth={2} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Orders by status</CardTitle></CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.ordersByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="status" stroke="#737373" fontSize={10} />
                  <YAxis stroke="#737373" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }} />
                  <Bar dataKey="count" fill="#fbbf24" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Recent orders</CardTitle>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-neutral-900"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardBody className="px-0 py-0">
            {recentOrders.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-neutral-500">No orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold">Order</th>
                      <th className="px-5 py-3 text-left font-semibold">Date</th>
                      <th className="px-5 py-3 text-left font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.id} className="border-t border-neutral-100">
                        <td className="px-5 py-3 font-mono text-xs text-neutral-700">
                          <Link href="/admin/orders" className="hover:underline">{o.invoiceNumber}</Link>
                        </td>
                        <td className="px-5 py-3 text-neutral-600">{formatDateTime(o.createdAt)}</td>
                        <td className="px-5 py-3">
                          <Badge variant={STATUS_TONE[o.status] ?? 'default'}>{o.status}</Badge>
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-neutral-900">{formatINR(o.totalPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top products</CardTitle></CardHeader>
          <CardBody className="space-y-3">
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-neutral-500">No sales data yet.</p>
            ) : (
              data.topProducts.map((p, i) => (
                <div key={p.productId} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-700">{i + 1}</span>
                    <p className="line-clamp-1 text-sm font-medium text-neutral-900">{p.name}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-neutral-600">{p.count} sold</span>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
