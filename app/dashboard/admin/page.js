'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, HandCoins, Package, Tractor, Users } from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import { formatBDT } from '@/lib/format';
import { EmptyState, StatCard } from '@/components/ui';

const BAR_COLORS = ['#2d6a4f', '#40916c', '#f4a259', '#74c69d', '#bc6c25', '#95d5b2'];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch('/api/admin/stats')
      .then((res) => setStats(res.data))
      .catch((err) => { toast.error(err.message); setStats(null); });
  }, []);

  return (
    <>
      <span className="kh-eyebrow">Admin dashboard</span>
      <h1 className="kh-heading">Platform Analytics</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>
        Every number below is built with MongoDB aggregation pipelines on the server.
      </p>

      {!stats ? (
        <>
          <div className="grid-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 104 }} />)}</div>
          <div className="skeleton" style={{ height: 360, marginTop: 26 }} />
        </>
      ) : (
        <>
          {stats.pendingOperators > 0 && (
            <div className="alert-banner" style={{ marginBottom: 26 }}>
              <AlertTriangle size={22} style={{ flexShrink: 0 }} />
              <span>
                {stats.pendingOperators} operator{stats.pendingOperators === 1 ? ' is' : 's are'} waiting for verification.{' '}
                <Link href="/dashboard/admin/users" style={{ textDecoration: 'underline', fontWeight: 800 }}>Review now</Link>
              </span>
            </div>
          )}

          <div className="grid-stats">
            <StatCard icon={Users} label="Total Users" value={stats.totalUsers} hint={`${stats.totalBuyers} buyers`} />
            <StatCard icon={Tractor} label="Total Operators" value={stats.totalOperators} hint={`${stats.pendingOperators} waiting for verification`} />
            <StatCard icon={Package} label="Total Batches" value={stats.totalBatches} hint={`${stats.openBatches} open now`} />
            <StatCard icon={HandCoins} label="Total Revenue" value={formatBDT(stats.totalRevenue)} hint={`${stats.validPayments} valid payments`} />
          </div>

          <div className="kh-card" style={{ padding: 26, marginTop: 28 }}>
            <h2 style={{ marginTop: 0 }}>Revenue by crop category</h2>
            {stats.revenueByCategory.length === 0 ? (
              <EmptyState title="No revenue yet" message="Valid payments will appear in this chart, grouped by crop category." />
            ) : (
              <div style={{ width: '100%', height: 340 }}>
                <ResponsiveContainer>
                  <BarChart data={stats.revenueByCategory} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" tick={{ fontSize: 13 }} />
                    <YAxis tickFormatter={(v) => `৳${Number(v).toLocaleString('en-IN')}`} tick={{ fontSize: 12 }} width={90} />
                    <Tooltip formatter={(value, name) => [name === 'revenue' ? formatBDT(value) : value, name === 'revenue' ? 'Revenue' : 'Orders']} />
                    <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                      {stats.revenueByCategory.map((entry, i) => (
                        <Cell key={entry.category} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
