'use client';

import { Leaf, PackageSearch, X } from 'lucide-react';

export function Logo({ light = false, size = 34 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span
        style={{
          width: size, height: size, borderRadius: 12, display: 'grid', placeItems: 'center',
          background: 'linear-gradient(135deg,#2d6a4f,#40916c)', color: '#fff', flexShrink: 0,
        }}
      >
        <Leaf size={size * 0.58} />
      </span>
      <span style={{ fontFamily: 'Georgia, serif', fontWeight: 800, fontSize: '1.35rem', color: light ? '#fff' : 'var(--kh-green-900)' }}>
        Krishi<span style={{ color: '#f4a259' }}>Haat</span>
      </span>
    </span>
  );
}

export function StatusBadge({ status }) {
  if (!status) return null;
  const label = String(status).replace(/_/g, ' ');
  return <span className={`badge-kh badge-${status}`}>{label}</span>;
}

export function PaymentBadge({ status }) {
  const label = status === 'refund_pending' ? 'Refund Pending' : status === 'paid' ? 'Paid' : 'Unpaid';
  return <span className={`badge-kh badge-${status}`}>{label}</span>;
}

export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="empty-state kh-card">
      <div className="icon"><PackageSearch size={34} /></div>
      <h3 style={{ margin: '0 0 8px', color: 'var(--kh-ink)' }}>{title}</h3>
      {message && <p style={{ margin: '0 auto 18px', maxWidth: 440, lineHeight: 1.6 }}>{message}</p>}
      {action}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, loading = false, onConfirm, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '1.2rem' }}>{title}</h3>
          <button className="btn-kh-ghost" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65, marginTop: 0 }}>{message}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 22 }}>
          <button className="btn-kh-outline" onClick={onClose} disabled={loading}>Cancel</button>
          <button className={danger ? 'btn-kh-danger' : 'btn-kh'} onClick={onConfirm} disabled={loading}>
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={wide ? { width: 'min(760px,100%)' } : undefined} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{title}</h3>
          <button className="btn-kh-ghost" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="kh-card stat-card">
      <div className="stat-icon">{Icon && <Icon size={24} />}</div>
      <div>
        <b>{value}</b>
        <span>{label}</span>
        {hint && <div style={{ color: 'var(--kh-muted)', fontSize: '.82rem', marginTop: 2 }}>{hint}</div>}
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid-cards">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="kh-card" style={{ padding: 0 }}>
          <div className="skeleton" style={{ height: 200, borderRadius: 0 }} />
          <div style={{ padding: 18, display: 'grid', gap: 10 }}>
            <div className="skeleton" style={{ height: 20, width: '80%' }} />
            <div className="skeleton" style={{ height: 16, width: '55%' }} />
            <div className="skeleton" style={{ height: 38 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SafeImage({ src, alt, className, style }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || '/images/fallback.svg'}
      alt={alt || ''}
      className={className}
      style={style}
      loading="lazy"
      onError={(e) => { if (!e.currentTarget.src.endsWith('/images/fallback.svg')) e.currentTarget.src = '/images/fallback.svg'; }}
    />
  );
}

export function Avatar({ user, size = 40 }) {
  if (user?.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.image} alt={user.name || 'Profile'} className="avatar" style={{ width: size, height: size }} />
    );
  }
  const initials = (user?.name || 'K').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      className="avatar"
      style={{
        width: size, height: size, display: 'grid', placeItems: 'center',
        background: 'var(--kh-green-700)', color: '#fff', fontWeight: 800, fontSize: size * 0.36,
      }}
    >
      {initials}
    </span>
  );
}
