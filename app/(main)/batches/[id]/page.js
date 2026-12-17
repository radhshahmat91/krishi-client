'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarDays, Leaf, Lock, MapPin, ShieldCheck, ShoppingBasket, Sprout, Truck, Weight,
} from 'lucide-react';
import { apiFetch, publicFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { DISTRICTS } from '@/lib/constants';
import { daysUntil, formatBDT, formatDate } from '@/lib/format';
import { EmptyState, SafeImage, StatusBadge } from '@/components/ui';

const STORAGE_TIPS = {
  Fruit: 'Keep at room temperature until fully ripe, then refrigerate. Wash just before eating.',
  Vegetable: 'Store in a cool, dry place or the vegetable drawer. Use within a few days for best taste.',
  'Rice & Grain': 'Keep in an airtight container away from moisture. Rinse before cooking.',
  Fish: 'Freeze immediately if not cooking today. Thaw slowly in the refrigerator.',
  'Honey & Dairy': 'Store honey at room temperature, sealed. Crystallisation is natural — warm the jar gently.',
  Spice: 'Keep sealed, away from sunlight, to protect colour and heat.',
};

export default function BatchDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [batch, setBatch] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicFetch(`/api/batches/${id}`)
      .then((res) => { setBatch(res.data); setQuantity(String(res.data.minOrderKg)); })
      .catch(() => setNotFound(true));
  }, [id]);

  useEffect(() => {
    if (user) {
      setPhone(user.phone || '');
      setDistrict(user.district || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const qty = Number(quantity);
  const summary = useMemo(() => {
    if (!batch || !Number.isFinite(qty) || qty <= 0) return null;
    return { subtotal: qty * batch.pricePerKg, delivery: batch.deliveryCharge, total: qty * batch.pricePerKg + batch.deliveryCharge };
  }, [batch, qty]);

  if (notFound) {
    return (
      <div className="kh-container" style={{ padding: '70px 0' }}>
        <EmptyState
          title="Harvest batch not found"
          message="This batch may have been removed, or the link is incorrect."
          action={<Link href="/batches" className="btn-kh">Browse open harvests</Link>}
        />
      </div>
    );
  }
  if (!batch) {
    return (
      <div className="kh-container" style={{ padding: '60px 0' }}>
        <div className="skeleton" style={{ height: 380, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 28, width: '55%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 18, width: '80%' }} />
      </div>
    );
  }

  const soldOut = batch.availableKg <= 0;
  const harvestPassed = new Date(batch.harvestDate) <= new Date();
  const orderBlockedReason = soldOut
    ? 'This batch is sold out.'
    : batch.status !== 'open'
      ? `This batch is ${batch.status} and no longer accepts orders.`
      : harvestPassed
        ? 'Orders have closed — the harvest date has passed.'
        : null;
  const soldPercent = batch.totalKg > 0 ? Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100) : 0;

  const validate = () => {
    const next = {};
    if (!Number.isInteger(qty)) next.quantity = 'Quantity must be a whole number of kg.';
    else if (qty < batch.minOrderKg) next.quantity = `Minimum order is ${batch.minOrderKg} kg.`;
    else if (qty > batch.availableKg) next.quantity = `Only ${batch.availableKg} kg is available.`;
    if (!phone.trim()) next.phone = 'Phone number is required.';
    if (!district) next.district = 'Please choose your delivery district.';
    if (!address.trim()) next.address = 'Delivery address is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: {
          batchId: batch._id,
          quantityKg: qty,
          buyerPhone: phone.trim(),
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
        },
      });
      toast.success('Order created. Redirecting to secure payment…');
      window.location.href = res.gatewayUrl;
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="kh-container" style={{ padding: '46px 0 80px' }}>
      <Link href="/batches" style={{ color: 'var(--kh-green-700)', fontWeight: 700 }}>← All harvest batches</Link>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 36, marginTop: 22, alignItems: 'start' }}>
        <div>
          <div style={{ position: 'relative' }}>
            <SafeImage src={batch.image} alt={batch.title} style={{ width: '100%', height: 400, objectFit: 'cover', borderRadius: 24, display: 'block' }} />
            <span style={{ position: 'absolute', top: 16, left: 16 }}>
              {soldOut ? <span className="badge-kh badge-soldout">Sold Out</span> : <StatusBadge status={batch.status} />}
            </span>
          </div>

          <div className="kh-card" style={{ padding: 24, marginTop: 22 }}>
            <h3 style={{ marginTop: 0, display: 'flex', gap: 9, alignItems: 'center' }}><Leaf size={20} color="#40916c" /> About this harvest</h3>
            <p style={{ lineHeight: 1.75, color: 'var(--kh-muted)' }}>{batch.description || 'Fresh produce from a verified farmer group.'}</p>
            <p style={{ lineHeight: 1.7, marginBottom: 0 }}>
              <b>Storage tip:</b> <span style={{ color: 'var(--kh-muted)' }}>{STORAGE_TIPS[batch.category] || STORAGE_TIPS.Fruit}</span>
            </p>
          </div>

          <div className="kh-card" style={{ padding: 24, marginTop: 22 }}>
            <h3 style={{ marginTop: 0 }}>Operator summary</h3>
            <div className="meta-row" style={{ fontSize: '.98rem', display: 'grid', gap: 9 }}>
              <span><Sprout size={17} /> <b>{batch.farmName}</b></span>
              <span>Operated by {batch.operatorName}</span>
              <span><MapPin size={17} /> Grown in {batch.district}</span>
              <span><ShieldCheck size={17} /> Verified by KrishiHaat admin</span>
            </div>
          </div>
        </div>

        <div>
          <span className="badge-kh badge-role">{batch.category}</span>
          <h1 className="kh-heading" style={{ marginTop: 14 }}>{batch.title}</h1>
          <div className="meta-row" style={{ fontSize: '.98rem', marginBottom: 20 }}>
            <span><Sprout size={17} /> {batch.cropName}</span>
            <span><MapPin size={17} /> {batch.district}</span>
            <span><CalendarDays size={17} /> Harvest {formatDate(batch.harvestDate)}{!harvestPassed && ` (${daysUntil(batch.harvestDate)} days to go)`}</span>
          </div>

          <div className="kh-card" style={{ padding: 24, marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <span className="price-tag" style={{ fontSize: '1.9rem' }}>{formatBDT(batch.pricePerKg)}<small> /kg</small></span>
                <div style={{ color: 'var(--kh-muted)', fontWeight: 650, marginTop: 4 }}>
                  Minimum order {batch.minOrderKg} kg · Delivery {formatBDT(batch.deliveryCharge)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b style={{ fontSize: '1.2rem' }}>{batch.availableKg} kg</b>
                <div style={{ color: 'var(--kh-muted)', fontWeight: 650 }}>available of {batch.totalKg} kg</div>
              </div>
            </div>
            <div className="progress-track" style={{ marginTop: 18 }}>
              <div className="progress-fill" style={{ width: `${soldPercent}%` }} />
            </div>
            <small style={{ color: 'var(--kh-muted)', fontWeight: 650 }}>{soldPercent}% of this harvest is already pre-ordered</small>
          </div>

          {/* Pre-order panel */}
          <div className="kh-card" style={{ padding: 26 }}>
            <h2 style={{ marginTop: 0, display: 'flex', gap: 10, alignItems: 'center' }}>
              <ShoppingBasket size={22} color="#2d6a4f" /> Pre-order this harvest
            </h2>

            {orderBlockedReason ? (
              <>
                <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>{orderBlockedReason}</p>
                <button className="btn-kh" disabled style={{ width: '100%' }}>Pre-order Now</button>
                <Link href="/batches" className="btn-kh-outline" style={{ width: '100%', marginTop: 12, boxSizing: 'border-box' }}>
                  See other open harvests
                </Link>
              </>
            ) : isPending ? (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', color: 'var(--kh-muted)', fontWeight: 650 }}>
                <span className="spinner" /> Checking your account…
              </div>
            ) : !user ? (
              <>
                <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>
                  Log in as a buyer to pre-order. You will come straight back to this batch after login.
                </p>
                <button className="btn-kh" style={{ width: '100%' }} onClick={() => router.push(`/login?next=${encodeURIComponent(`/batches/${batch._id}`)}`)}>
                  <Lock size={17} /> Login to Pre-order
                </button>
              </>
            ) : user.role !== 'user' ? (
              <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65, margin: 0 }}>
                Only buyers can place orders. You are logged in as {user.role === 'admin' ? 'an admin' : 'an operator'}.
              </p>
            ) : (
              <form onSubmit={handleOrder} noValidate>
                <div className="form-grid">
                  <div>
                    <label className="kh-label">Your name</label>
                    <input className="kh-input" value={user.name} readOnly />
                  </div>
                  <div>
                    <label className="kh-label">Email</label>
                    <input className="kh-input" value={user.email} readOnly />
                  </div>
                  <div>
                    <label className="kh-label" htmlFor="phone">Phone *</label>
                    <input id="phone" className="kh-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
                    {errors.phone && <div className="field-error">{errors.phone}</div>}
                  </div>
                  <div>
                    <label className="kh-label" htmlFor="district">Delivery district *</label>
                    <select id="district" className="kh-select" value={district} onChange={(e) => setDistrict(e.target.value)}>
                      <option value="">Choose district</option>
                      {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {errors.district && <div className="field-error">{errors.district}</div>}
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <label className="kh-label" htmlFor="address">Delivery address *</label>
                  <textarea id="address" className="kh-textarea" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area" />
                  {errors.address && <div className="field-error">{errors.address}</div>}
                </div>
                <div style={{ marginTop: 16 }}>
                  <label className="kh-label" htmlFor="quantity">
                    <Weight size={15} style={{ verticalAlign: -2 }} /> Quantity (kg) * — min {batch.minOrderKg}, max {batch.availableKg}
                  </label>
                  <input
                    id="quantity" type="number" min={batch.minOrderKg} max={batch.availableKg} step={1}
                    className="kh-input" value={quantity} onChange={(e) => setQuantity(e.target.value)}
                  />
                  {errors.quantity && <div className="field-error">{errors.quantity}</div>}
                </div>

                {summary && (
                  <div style={{ background: 'var(--kh-green-100)', borderRadius: 14, padding: 16, marginTop: 18, display: 'grid', gap: 7, fontWeight: 650 }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{qty} kg × {formatBDT(batch.pricePerKg)}</span><span>{formatBDT(summary.subtotal)}</span>
                    </span>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Truck size={15} /> Delivery charge</span>
                      <span>{formatBDT(summary.delivery)}</span>
                    </span>
                    <span style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--kh-border)', paddingTop: 9, fontSize: '1.1rem' }}>
                      <span>Total</span><span>{formatBDT(summary.total)}</span>
                    </span>
                  </div>
                )}

                <button type="submit" className="btn-kh-amber" style={{ width: '100%', marginTop: 20 }} disabled={submitting}>
                  {submitting ? 'Redirecting to SSLCommerz…' : 'Pre-order Now & Pay with SSLCommerz'}
                </button>
                <small style={{ display: 'block', textAlign: 'center', color: 'var(--kh-muted)', marginTop: 11, lineHeight: 1.55 }}>
                  Your kilograms are reserved after a validated payment. If the harvest fails,
                  your order becomes refund pending.
                </small>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
