'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Download, Package, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { formatBDT, formatDate } from '@/lib/format';
import { downloadInvoice } from '@/lib/invoice';
import { PaymentBadge, StatusBadge } from './ui';

function PaymentResultContent({ kind }) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId');
  const batchId = searchParams.get('batchId');
  const reason = searchParams.get('reason');
  const [order, setOrder] = useState(null);
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (kind === 'success' && tranId && session?.user) {
      apiFetch(`/api/orders/my/${tranId}`)
        .then((res) => setOrder(res.data))
        .catch(() => setOrder(null));
    }
  }, [kind, tranId, session?.user]);

  if (isPending) {
    return <div className="kh-container" style={{ padding: 90, textAlign: 'center' }}><span className="spinner" /></div>;
  }
  if (!session?.user) {
    return (
      <div className="kh-container" style={{ padding: '70px 0 90px', maxWidth: 560, textAlign: 'center' }}>
        <h1 className="kh-heading">Please log in</h1>
        <p className="kh-subheading" style={{ margin: '0 auto 28px' }}>Payment result pages are available to the buyer who placed the order.</p>
        <Link href="/login?next=%2Fdashboard%2Fuser%2Forders" className="btn-kh">Login to view my orders</Link>
      </div>
    );
  }

  if (kind === 'success') {
    const refundPending = reason === 'sold-out-refund' || order?.paymentStatus === 'refund_pending';
    return (
      <div className="kh-container" style={{ padding: '70px 0 90px', maxWidth: 640, textAlign: 'center' }}>
        {refundPending ? (
          <AlertTriangle size={64} color="#f4a259" style={{ margin: '0 auto 18px' }} />
        ) : (
          <CheckCircle2 size={64} color="#2d6a4f" style={{ margin: '0 auto 18px' }} />
        )}
        <h1 className="kh-heading">{refundPending ? 'Payment received — refund pending' : 'Payment successful!'}</h1>
        <p className="kh-subheading" style={{ margin: '0 auto 30px' }}>
          {refundPending
            ? 'Your payment was validated, but the last kilograms of this batch were taken by another buyer at the same moment. Your order is marked refund pending and the amount will be returned.'
            : 'Your pre-order is confirmed. The farmer will harvest your kilograms fresh and dispatch them after the harvest date.'}
        </p>

        {order && (
          <div className="kh-card" style={{ padding: 26, textAlign: 'left', marginBottom: 28 }}>
            <div style={{ display: 'grid', gap: 11, fontWeight: 650 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}><span>Batch</span><span style={{ textAlign: 'right' }}>{order.batchTitle}</span></span>
              <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>Quantity</span><span>{order.quantityKg} kg</span></span>
              <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>Amount</span><span>{formatBDT(order.totalAmount)}</span></span>
              <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>Harvest date</span><span>{formatDate(order.harvestDate)}</span></span>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}><span>Transaction ID</span><span style={{ wordBreak: 'break-all', textAlign: 'right' }}>{order.tranId}</span></span>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Status</span>
                <span style={{ display: 'flex', gap: 8 }}><StatusBadge status={order.status} /><PaymentBadge status={order.paymentStatus} /></span>
              </span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/dashboard/user/orders" className="btn-kh"><Package size={18} /> My Orders</Link>
          {order && order.paymentStatus === 'paid' && (
            <button className="btn-kh-outline" onClick={() => downloadInvoice(order)}>
              <Download size={18} /> Download Invoice PDF
            </button>
          )}
          <Link href="/batches" className="btn-kh-outline">Browse more harvests</Link>
        </div>
      </div>
    );
  }

  const isCancel = kind === 'cancel';
  return (
    <div className="kh-container" style={{ padding: '70px 0 90px', maxWidth: 640, textAlign: 'center' }}>
      <XCircle size={64} color="#b3261e" style={{ margin: '0 auto 18px' }} />
      <h1 className="kh-heading">{isCancel ? 'Payment cancelled' : 'Payment failed'}</h1>
      <p className="kh-subheading" style={{ margin: '0 auto 30px' }}>
        {isCancel
          ? 'You cancelled the payment, so nothing was charged and no kilograms were reserved.'
          : 'The payment could not be completed, so nothing was charged. You can try again — the batch may still have kilograms available.'}
        {tranId && <> Transaction: <b>{tranId}</b>.</>}
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {batchId ? (
          <Link href={`/batches/${batchId}`} className="btn-kh">Back to the batch</Link>
        ) : (
          <Link href="/batches" className="btn-kh">Browse harvests</Link>
        )}
        <Link href="/dashboard/user/orders" className="btn-kh-outline">My Orders</Link>
      </div>
    </div>
  );
}

export default function PaymentResult({ kind }) {
  return (
    <Suspense fallback={<div className="kh-container" style={{ padding: 90, textAlign: 'center' }}><span className="spinner" /></div>}>
      <PaymentResultContent kind={kind} />
    </Suspense>
  );
}
