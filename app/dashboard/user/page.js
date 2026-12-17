'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CreditCard, HandCoins, Package, Sprout, Weight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { formatBDT } from '@/lib/format';
import { StatCard } from '@/components/ui';

export default function UserOverviewPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch('/api/user/stats')
      .then((res) => setStats(res.data))
      .catch((err) => { toast.error(err.message); setStats({ totalOrders: 0, activeOrders: 0, totalKgPurchased: 0, totalSpent: 0 }); });
  }, []);

  return (
    <>
      <span className="kh-eyebrow">Buyer dashboard</span>
      <h1 className="kh-heading">Assalamu alaikum, {session?.user?.name?.split(' ')[0] || 'friend'} 🌿</h1>
      <p className="kh-subheading" style={{ marginBottom: 32 }}>Your pre-orders, kilograms and spending at a glance.</p>

      {!stats ? (
        <div className="grid-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 104 }} />)}</div>
      ) : (
        <div className="grid-stats">
          <StatCard icon={Package} label="Total Orders" value={stats.totalOrders} />
          <StatCard icon={Sprout} label="Active Orders" value={stats.activeOrders} hint="Confirmed + dispatched" />
          <StatCard icon={Weight} label="Total Kg Purchased" value={`${stats.totalKgPurchased} kg`} />
          <StatCard icon={HandCoins} label="Total Spent" value={formatBDT(stats.totalSpent)} />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 22, marginTop: 30 }}>
        <div className="kh-card" style={{ padding: 26 }}>
          <Package size={28} color="#2d6a4f" />
          <h3>My Orders</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>Track every pre-order from confirmation to delivery, and download invoices.</p>
          <Link href="/dashboard/user/orders" className="btn-kh">View orders</Link>
        </div>
        <div className="kh-card" style={{ padding: 26 }}>
          <CreditCard size={28} color="#2d6a4f" />
          <h3>Payment History</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>Every SSLCommerz transaction — valid, failed or cancelled — in one place.</p>
          <Link href="/dashboard/user/payments" className="btn-kh-outline">View payments</Link>
        </div>
        <div className="kh-card" style={{ padding: 26 }}>
          <Sprout size={28} color="#2d6a4f" />
          <h3>New Harvests</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>Fresh batches open every week. Reserve your kilograms before they sell out.</p>
          <Link href="/batches" className="btn-kh-amber">Browse harvests</Link>
        </div>
      </div>
    </>
  );
}
