'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { HandCoins, Package, Weight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/format';
import { EmptyState, PaymentBadge, StatCard, StatusBadge } from '@/components/ui';

export default function BatchOrdersPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiFetch(`/api/batches/${id}/orders`)
      .then((res) => setData(res.data))
      .catch((err) => { toast.error(err.message); setFailed(true); });
  }, [id]);

  if (failed) {
    return (
      <EmptyState
        title="Batch orders not available"
        message="This batch may belong to another operator, or it no longer exists."
        action={<Link href="/dashboard/operator/my-batches" className="btn-kh">Back to My Batches</Link>}
      />
    );
  }
  if (!data) return <div className="skeleton" style={{ height: 420 }} />;

  const { batch, orders, summary } = data;
  return (
    <>
      <Link href="/dashboard/operator/my-batches" style={{ color: 'var(--kh-green-700)', fontWeight: 700 }}>← My Batches</Link>
      <h1 className="kh-heading" style={{ marginTop: 16 }}>{batch.title}</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>
        {batch.cropName} · {batch.district} · Harvest {formatDate(batch.harvestDate)} · <StatusBadge status={batch.status} />
      </p>

      <div className="grid-stats" style={{ marginBottom: 30 }}>
        <StatCard icon={Package} label="Paid Orders" value={summary.totalOrders} />
        <StatCard icon={Weight} label="Kg Sold" value={`${summary.totalKgSold} kg`} />
        <StatCard icon={Weight} label="Kg Left" value={`${summary.kgLeft} kg`} />
        <StatCard icon={HandCoins} label="Revenue" value={formatBDT(summary.revenue)} />
      </div>

      <h2 style={{ marginBottom: 18 }}>Buyer list</h2>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" message="When buyers pre-order this batch, their delivery details will appear here." />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>Buyer</th><th>Phone</th><th>Delivery</th><th>Kg</th><th>Amount</th><th>Order</th><th>Payment</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td><b>{order.buyerName}</b><small style={{ display: 'block', color: 'var(--kh-muted)' }}>{order.buyerEmail}</small></td>
                  <td>{order.buyerPhone}</td>
                  <td style={{ minWidth: 200 }}>{order.deliveryAddress}<small style={{ display: 'block', color: 'var(--kh-muted)' }}>{order.deliveryDistrict}</small></td>
                  <td>{order.quantityKg} kg</td>
                  <td><b>{formatBDT(order.totalAmount)}</b></td>
                  <td><StatusBadge status={order.status} /></td>
                  <td><PaymentBadge status={order.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
