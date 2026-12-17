'use client';

/** Compact 3D banner used at the top of inner pages (batches, AI, about). */
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const HarvestScene3D = dynamic(() => import('./HarvestScene3D'), { ssr: false });

export default function PageHero3D({ eyebrow, title, subtitle }) {
  return (
    <section className="page-hero">
      <HarvestScene3D className="hero-3d" />
      <div className="kh-container hero-content" style={{ padding: '58px 0 64px' }}>
        <motion.div
          initial={{ opacity: 0, y: 28, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.75, ease: [0.2, 0.75, 0.25, 1] }}
          style={{ maxWidth: 780 }}
        >
          <span className="hero-badge">{eyebrow}</span>
          <h1 className="page-hero-title">{title}</h1>
          {subtitle && <p className="page-hero-subtitle">{subtitle}</p>}
        </motion.div>
      </div>
    </section>
  );
}
