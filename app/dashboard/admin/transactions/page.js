'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { HandCoins } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/format';
import { EmptyState, StatCard, StatusBadge } from '@/components/ui';

const FILTERS = ['all', 'VALID', 'FAILED', 'CANCELLED'];

export default function AdminTransactionsPage() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setData(null);
    apiFetch(`/api/admin/transactions${filter !== 'all' ? `?status=${filter}` : ''}`)
      .then(setData)
      .catch((err) => { toast.error(err.message); setData({ data: [], totalValidRevenue: 0, validCount: 0 }); });
  }, [filter]);

  const transactions = data?.data || [];

  return (
    <>
      <span className="kh-eyebrow">Admin dashboard</span>
      <h1 className="kh-heading">Transactions</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>Every SSLCommerz payment record on the platform.</p>

      <div style={{ maxWidth: 420, marginBottom: 28 }}>
        <StatCard
          icon={HandCoins}
          label="Total Valid Revenue"
          value={data ? formatBDT(data.totalValidRevenue) : '…'}
          hint={data ? `${data.validCount} valid payments` : undefined}
        />
      </div>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 24 }}>
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? 'btn-kh btn-sm' : 'btn-kh-outline btn-sm'} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {data === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions with this status" message="Try another status filter." />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>Transaction ID</th><th>Buyer</th><th>Operator</th><th>Crop</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  <td style={{ wordBreak: 'break-all', minWidth: 140 }}>{tx.tranId}</td>
                  <td>{tx.buyerEmail}</td>
                  <td>{tx.operatorEmail}</td>
                  <td>{tx.cropName}</td>
                  <td><b>{formatBDT(tx.amount)}</b></td>
                  <td>{tx.cardType || '—'}</td>
                  <td><StatusBadge status={tx.status.toLowerCase()} /></td>
                  <td>{formatDate(tx.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
