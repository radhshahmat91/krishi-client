'use client';

import Link from 'next/link';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { CalendarDays, MapPin, Sprout, Weight } from 'lucide-react';
import { formatBDT, formatDate } from '@/lib/format';
import { SafeImage, StatusBadge } from './ui';

export default function BatchCard({ batch, index = 0 }) {
  const soldOut = batch.availableKg <= 0;
  const soldPercent = batch.totalKg > 0 ? Math.min(100, Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100)) : 0;

  // Pointer-driven 3D tilt + travelling glare.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 220, damping: 20 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 220, damping: 20 });
  const glareX = useTransform(px, (v) => v * 100);
  const glareY = useTransform(py, (v) => v * 100);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255,255,255,.34), transparent 46%)`;

  const onPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };
  const onPointerLeave = () => { px.set(0.5); py.set(0.5); };

  return (
    <motion.article
      className="kh-card batch-card"
      initial={{ opacity: 0, y: 34, rotateX: 10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.2, 0.75, 0.25, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 950 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <motion.div className="card-glare" style={{ background: glare }} />
      <div className="cover-wrap">
        <SafeImage src={batch.image} alt={batch.title} className="cover" />
        <span style={{ position: 'absolute', top: 12, left: 12, zIndex: 2 }}>
          {soldOut ? <span className="badge-kh badge-soldout">Sold Out</span> : <StatusBadge status={batch.status} />}
        </span>
        <span className="badge-kh badge-role" style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>{batch.category}</span>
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
