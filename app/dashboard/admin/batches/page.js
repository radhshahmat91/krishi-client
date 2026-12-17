'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/format';
import { EmptyState, SafeImage, StatusBadge } from '@/components/ui';

const FILTERS = ['all', 'open', 'dispatched', 'delivered', 'cancelled'];

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setBatches(null);
    apiFetch(`/api/admin/batches${filter !== 'all' ? `?status=${filter}` : ''}`)
      .then((res) => setBatches(res.data))
      .catch((err) => { toast.error(err.message); setBatches([]); });
  }, [filter]);

  return (
    <>
      <span className="kh-eyebrow">Admin dashboard</span>
      <h1 className="kh-heading">All Batches</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>A read-only view of every harvest batch on the platform.</p>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 24 }}>
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? 'btn-kh btn-sm' : 'btn-kh-outline btn-sm'} style={{ textTransform: 'capitalize' }} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {batches === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : batches.length === 0 ? (
        <EmptyState title="No batches with this status" message="Try another status filter." />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>Batch</th><th>Operator</th><th>Crop</th><th>Harvest</th><th>Sold / Total</th><th>Price</th><th>Status</th></tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 220 }}>
                      <SafeImage src={batch.image} alt={batch.title} className="thumb" />
                      <b style={{ lineHeight: 1.35 }}>{batch.title}</b>
                    </div>
                  </td>
                  <td>{batch.farmName}<small style={{ display: 'block', color: 'var(--kh-muted)' }}>{batch.operatorEmail}</small></td>
                  <td>{batch.cropName}<small style={{ display: 'block', color: 'var(--kh-muted)' }}>{batch.district}</small></td>
                  <td>{formatDate(batch.harvestDate)}</td>
                  <td>{batch.totalKg - batch.availableKg} / {batch.totalKg} kg</td>
                  <td>{formatBDT(batch.pricePerKg)}/kg</td>
                  <td><StatusBadge status={batch.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
