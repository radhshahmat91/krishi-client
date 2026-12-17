'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/format';
import { EmptyState, StatusBadge } from '@/components/ui';

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState(null);

  useEffect(() => {
    apiFetch('/api/payments/my')
      .then((res) => setPayments(res.data))
      .catch((err) => { toast.error(err.message); setPayments([]); });
  }, []);

  return (
    <>
      <span className="kh-eyebrow">Buyer dashboard</span>
      <h1 className="kh-heading">Payment History</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>Your SSLCommerz transaction records — valid, failed and cancelled attempts.</p>

      {payments === null ? (
        <div className="skeleton" style={{ height: 320 }} />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          message="Payments you make for harvest pre-orders will be recorded here."
          action={<Link href="/batches" className="btn-kh">Browse open harvests</Link>}
        />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>Crop</th><th>Amount</th><th>Transaction ID</th><th>Method</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment._id}>
                  <td><b>{payment.cropName}</b>{payment.category && <small style={{ display: 'block', color: 'var(--kh-muted)' }}>{payment.category}</small>}</td>
                  <td><b>{formatBDT(payment.amount)}</b> <small style={{ color: 'var(--kh-muted)' }}>{payment.currency}</small></td>
                  <td style={{ wordBreak: 'break-all' }}>{payment.tranId}</td>
                  <td>{payment.cardType || '—'}</td>
                  <td><StatusBadge status={payment.status.toLowerCase()} /></td>
                  <td>{formatDate(payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
