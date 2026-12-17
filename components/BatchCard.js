'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Sprout, Weight } from 'lucide-react';
import { formatBDT, formatDate } from '@/lib/format';
import { SafeImage, StatusBadge } from './ui';

export default function BatchCard({ batch, index = 0 }) {
  const soldOut = batch.availableKg <= 0;
  const soldPercent = batch.totalKg > 0 ? Math.min(100, Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100)) : 0;
  return (
    <motion.article
      className="kh-card batch-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
    >
      <div style={{ position: 'relative' }}>
        <SafeImage src={batch.image} alt={batch.title} className="cover" />
        <span style={{ position: 'absolute', top: 12, left: 12 }}>
          {soldOut ? <span className="badge-kh badge-soldout">Sold Out</span> : <StatusBadge status={batch.status} />}
        </span>
        <span className="badge-kh badge-role" style={{ position: 'absolute', top: 12, right: 12 }}>{batch.category}</span>
      </div>
      <div className="body">
        <h3>{batch.title}</h3>
        <div className="meta-row">
          <span><Sprout size={15} /> {batch.cropName}</span>
          <span><MapPin size={15} /> {batch.district}</span>
          <span><CalendarDays size={15} /> Harvest {formatDate(batch.harvestDate)}</span>
        </div>
        <div className="meta-row">
          <span><Weight size={15} /> {batch.availableKg} kg available</span>
          <span>· {batch.farmName}</span>
        </div>
        <div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${soldPercent}%` }} /></div>
          <small style={{ color: 'var(--kh-muted)', fontWeight: 650 }}>{soldPercent}% pre-ordered</small>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 8, flexWrap: 'wrap' }}>
          <span className="price-tag">{formatBDT(batch.pricePerKg)}<small> /kg</small></span>
          <span style={{ display: 'flex', gap: 8 }}>
            <Link href={`/batches/${batch._id}`} className="btn-kh-outline btn-sm">View Details</Link>
            {soldOut ? (
              <button className="btn-kh btn-sm" disabled>Sold Out</button>
            ) : (
              <Link href={`/batches/${batch._id}`} className="btn-kh btn-sm">Pre-order</Link>
            )}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
