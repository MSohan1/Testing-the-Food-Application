'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { adminApi } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { formatINR } from '@/lib/format';

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  paid: '#3b82f6',
  packed: '#6366f1',
  shipped: '#8b5cf6',
  delivered: '#10b981',
  cancelled: '#ef4444',
};

export default function AdminAnalyticsPage() {
  const analytics = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: adminApi.analytics,
  });

  if (analytics.isLoading || !analytics.data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  const data = analytics.data;
  const revenueChart = data.revenueByDay.map((d) => ({
    date: d.date,
    revenue: d.revenuePaise / 100,
  }));
  const statusPie = data.ordersByStatus.filter((s) => s.count > 0);
  const topProductsChart = data.topProducts.map((p) => ({
    name: p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name,
    count: p.count,
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-neutral-900 md:text-3xl">Analytics</h1>
        <p className="mt-1 text-sm text-neutral-600">Revenue, mix, and product performance.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Gross revenue
            </p>
            <p className="mt-2 text-2xl font-bold text-neutral-900">
              {formatINR(data.totalRevenuePaise)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">Across {data.totalOrders} orders</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Average order value
            </p>
            <p className="mt-2 text-2xl font-bold text-neutral-900">
              {formatINR(data.avgOrderPaise)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">Paid orders only</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Pending shipments
            </p>
            <p className="mt-2 text-2xl font-bold text-neutral-900">{data.pendingShipments}</p>
            <p className="mt-1 text-xs text-neutral-500">Paid or packed, awaiting ship</p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue — last 7 days</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart}>
                <defs>
                  <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#737373" fontSize={12} />
                <YAxis
                  stroke="#737373"
                  fontSize={12}
                  tickFormatter={(v) => `₹${v.toLocaleString('en-IN')}`}
                />
                <Tooltip
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fill="url(#fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order status distribution</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="h-80">
              {statusPie.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                  No order data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusPie}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={110}
                      innerRadius={60}
                      paddingAngle={2}
                      label={(entry) => `${entry.status} (${entry.count})`}
                    >
                      {statusPie.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? '#737373'}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }} />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top products by units sold</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="h-80">
              {topProductsChart.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                  No sales data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProductsChart} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" stroke="#737373" fontSize={12} allowDecimals={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#737373"
                      fontSize={11}
                      width={140}
                    />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }} />
                    <Bar dataKey="count" fill="#0a0a0a" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
