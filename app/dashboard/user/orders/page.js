'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/format';
import { downloadInvoice } from '@/lib/invoice';
import { EmptyState, PaymentBadge, SafeImage, StatusBadge } from '@/components/ui';

const FILTERS = ['all', 'confirmed', 'dispatched', 'delivered', 'cancelled', 'failed'];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setOrders(null);
    apiFetch(`/api/orders/my${filter !== 'all' ? `?status=${filter}` : ''}`)
      .then((res) => setOrders(res.data))
      .catch((err) => { toast.error(err.message); setOrders([]); });
  }, [filter]);

  return (
    <>
      <span className="kh-eyebrow">Buyer dashboard</span>
      <h1 className="kh-heading">My Orders</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>Every harvest you have pre-ordered, with live order and payment status.</p>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 24 }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            className={filter === f ? 'btn-kh btn-sm' : 'btn-kh-outline btn-sm'}
            style={{ textTransform: 'capitalize' }}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {orders === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : orders.length === 0 ? (
        <EmptyState
          title={filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
          message="When you pre-order a harvest, it will appear here with its payment and delivery status."
          action={<Link href="/batches" className="btn-kh">Browse open harvests</Link>}
        />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr>
                <th>Batch</th><th>Farm</th><th>Kg</th><th>Total</th><th>Harvest</th><th>Order</th><th>Payment</th><th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 220 }}>
                      <SafeImage src={order.image} alt={order.batchTitle} className="thumb" />
                      <div>
                        <b style={{ display: 'block', lineHeight: 1.35 }}>{order.batchTitle}</b>
                        <small style={{ color: 'var(--kh-muted)' }}>{order.cropName} · {order.tranId}</small>
                      </div>
                    </div>
                  </td>
                  <td>{order.farmName}</td>
                  <td>{order.quantityKg} kg</td>
                  <td><b>{formatBDT(order.totalAmount)}</b></td>
                  <td>{formatDate(order.harvestDate)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td><PaymentBadge status={order.paymentStatus} /></td>
                  <td>
                    {order.paymentStatus === 'paid' ? (
                      <button className="btn-kh-outline btn-sm" onClick={() => downloadInvoice(order)}>
                        <Download size={15} /> PDF
                      </button>
                    ) : (
                      <span style={{ color: 'var(--kh-muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
