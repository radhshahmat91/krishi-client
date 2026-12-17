'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, HandCoins, Package, PlusCircle, Sprout, Tractor, Weight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { formatBDT } from '@/lib/format';
import { StatCard, StatusBadge } from '@/components/ui';

export default function OperatorOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const [stats, setStats] = useState(null);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    apiFetch('/api/operator/stats')
      .then((res) => setStats(res.data))
      .catch((err) => { toast.error(err.message); setStats({ totalBatches: 0, openBatches: 0, totalKgSold: 0, totalRevenue: 0 }); });
    apiFetch('/api/batches/my')
      .then((res) => setBatches(res.data.slice(0, 5)))
      .catch(() => setBatches([]));
  }, []);

  return (
    <>
      <span className="kh-eyebrow">Operator dashboard</span>
      <h1 className="kh-heading">{user?.farmName || 'Your farm'}</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>Batches, kilograms sold and revenue — calculated live from the database.</p>

      {user && !user.isVerified && (
        <div className="alert-banner" style={{ marginBottom: 28 }}>
          <AlertTriangle size={22} style={{ flexShrink: 0 }} />
          <span>Your account is waiting for admin verification. You can create batches after you are verified.</span>
        </div>
      )}

      {!stats ? (
        <div className="grid-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 104 }} />)}</div>
      ) : (
        <div className="grid-stats">
          <StatCard icon={Tractor} label="Total Batches" value={stats.totalBatches} />
          <StatCard icon={Sprout} label="Open Batches" value={stats.openBatches} />
          <StatCard icon={Weight} label="Total Kg Sold" value={`${stats.totalKgSold} kg`} />
          <StatCard icon={HandCoins} label="Total Revenue" value={formatBDT(stats.totalRevenue)} hint="Valid payments only" />
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '30px 0' }}>
        <Link href="/dashboard/operator/add-batch" className="btn-kh"><PlusCircle size={18} /> Add a Batch</Link>
        <Link href="/dashboard/operator/my-batches" className="btn-kh-outline"><Package size={18} /> Manage My Batches</Link>
      </div>

      {batches.length > 0 && (
        <>
          <h2 style={{ marginBottom: 18 }}>Recent batches</h2>
          <div className="kh-table-wrap">
            <table className="kh-table">
              <thead><tr><th>Batch</th><th>Sold / Total</th><th>Price</th><th>Status</th></tr></thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch._id}>
                    <td><b>{batch.title}</b><small style={{ display: 'block', color: 'var(--kh-muted)' }}>{batch.cropName} · {batch.district}</small></td>
                    <td>{batch.totalKg - batch.availableKg} / {batch.totalKg} kg</td>
                    <td>{formatBDT(batch.pricePerKg)}/kg</td>
                    <td><StatusBadge status={batch.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
