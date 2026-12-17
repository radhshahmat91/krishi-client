'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight, BadgeCheck, CalendarClock, CreditCard, HandCoins, Leaf, MousePointerClick,
  Quote, ShieldCheck, ShoppingBasket, Sparkles, Tractor, Truck,
} from 'lucide-react';
import { publicFetch } from '@/lib/api';
import BatchCard from '@/components/BatchCard';
import { useLanguage } from '@/components/LanguageProvider';
import { CardSkeletonGrid, EmptyState, SafeImage } from '@/components/ui';

// Three.js hero scene — client-only, code-split so it never blocks first paint.
const HarvestScene3D = dynamic(() => import('@/components/HarvestScene3D'), { ssr: false });

const MARQUEE_CROPS = [
  'Himsagar Mango', 'Pabna Onion', 'Bogura Potato', 'Satkhira Honey',
  'Barisal Hilsa', 'Rajshahi Litchi', 'Dinajpur Rice', 'Khulna Shrimp',
  'Cumilla Vegetables', 'Sylhet Tea', 'Chapai Mango', 'Jessore Date Molasses',
];

const STEPS = [
  { icon: MousePointerClick, title: 'Choose a Harvest', text: 'Browse open batches from verified farmer groups across Bangladesh.' },
  { icon: ShoppingBasket, title: 'Pre-order in kg', text: 'Reserve exactly the kilograms your family or business needs.' },
  { icon: CreditCard, title: 'Pay Securely', text: 'Pay online with SSLCommerz — card, bKash, Nagad and more.' },
  { icon: Truck, title: 'Get It Delivered After Harvest', text: 'We pick only what is sold, so your produce arrives at peak freshness.' },
];

const TESTIMONIALS = [
  { name: 'Nusrat Jahan', place: 'Dhaka', text: 'I pre-ordered 10 kg of Himsagar in May. The mangoes arrived two days after harvest — the best I have had in years, and cheaper than the market.' },
  { name: 'Abdul Karim', place: 'Barind Mango Growers, Rajshahi', text: 'Knowing 60% of my orchard was sold before picking changed everything. No distress sale to middlemen this year.' },
  { name: 'Tanvir Hasan', place: 'Chattogram', text: 'The batch page told me the farm, district and harvest date. That traceability is why I keep coming back.' },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [batches, setBatches] = useState(null);
  const [crops, setCrops] = useState([]);
  const [error, setError] = useState('');
  const { scrollY } = useScroll();
  const heroCopyY = useTransform(scrollY, [0, 520], [0, 74]);
  const heroVisualY = useTransform(scrollY, [0, 520], [0, -46]);
  const heroFade = useTransform(scrollY, [0, 620], [1, 0.25]);

  useEffect(() => {
    publicFetch('/api/batches/latest')
      .then((res) => setBatches(res.data))
      .catch((err) => { setBatches([]); setError(err.message); });
    publicFetch('/api/crops?active=true')
      .then((res) => setCrops(res.data.slice(0, 8)))
      .catch(() => setCrops([]));
  }, []);

  return (
    <>
      {/* Hero — interactive Three.js harvest scene */}
      <section className="hero">
        <HarvestScene3D className="hero-3d" />
        <motion.div className="kh-container hero-content" style={{ opacity: heroFade }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(310px,1fr))', gap: 48, alignItems: 'center', padding: '84px 0 96px' }}>
            <motion.div style={{ y: heroCopyY }}>
              <motion.span
                className="hero-badge"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
              >
                <span className="pulse-dot" /> <Leaf size={15} /> Farm-to-Home · Bangladesh
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 34, rotateX: 12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.8, delay: 0.08, ease: [0.2, 0.75, 0.25, 1] }}
                style={{ marginTop: 22 }}
              >
                {t.heroTitle}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.22 }}
              >
                {t.heroSubtitle}
              </motion.p>
              <motion.div
                style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 32 }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.34 }}
              >
                <Link href="/batches" className="btn-kh-amber">{t.browseHarvests} <ArrowRight size={18} /></Link>
                <Link href="/ai-assistant" className="btn-kh-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.65)', backdropFilter: 'blur(8px)' }}>
                  <Sparkles size={18} /> Ask the AI Assistant
                </Link>
                <Link href="/register" className="btn-kh-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.65)', backdropFilter: 'blur(8px)' }}>
                  <Tractor size={18} /> {t.sellHarvest}
                </Link>
              </motion.div>
              <motion.div
                className="stat-strip"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.46 }}
              >
                <div><b>64</b><span>Districts covered</span></div>
                <div><b>0</b><span>Middlemen</span></div>
                <div><b>100%</b><span>Traceable batches</span></div>
              </motion.div>
            </motion.div>

            <motion.div
              className="hero-visual"
              style={{ y: heroVisualY }}
              initial={{ opacity: 0, scale: 0.92, rotateY: -14 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.2, 0.75, 0.25, 1] }}
            >
              <div className="hero-arch">
                <SafeImage
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=80"
                  alt="Fresh harvest produce at a Bangladeshi farm market"
                  className="hero-img"
                />
              </div>
              <div className="float-chip" style={{ top: 34, left: -14 }}>
                <span className="chip-icon"><BadgeCheck size={20} /></span>
                <span><b>Verified farmers</b><small>Admin-checked groups</small></span>
              </div>
              <div className="float-chip amber" style={{ bottom: 88, right: -10, animationDelay: '1.2s' }}>
                <span className="chip-icon"><CalendarClock size={20} /></span>
                <span><b>Harvest in 6 days</b><small>Himsagar · Rajshahi</small></span>
              </div>
              <div className="float-chip" style={{ bottom: -18, left: 34, animationDelay: '2.1s' }}>
                <span className="chip-icon"><ShieldCheck size={20} /></span>
                <span><b>Secure payment</b><small>SSLCommerz validated</small></span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Crop marquee */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_CROPS, ...MARQUEE_CROPS].map((crop, i) => (
            <span key={`${crop}-${i}`} className="marquee-item"><Leaf size={15} /> {crop}</span>
          ))}
        </div>
      </div>

      {/* Dynamic: latest open batches */}
      <section className="kh-section">
        <div className="kh-container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 34 }}>
            <div>
              <span className="kh-eyebrow">Fresh from the field</span>
              <h2 className="kh-heading">{t.openBatches}</h2>
              <p className="kh-subheading">The six newest harvests open for pre-order right now. When the kilograms are gone, the batch sells out.</p>
            </div>
            <Link href="/batches" className="btn-kh-outline">View all batches <ArrowRight size={17} /></Link>
          </div>
          {batches === null ? (
            <CardSkeletonGrid count={6} />
          ) : batches.length === 0 ? (
            <EmptyState
              title="No open harvests right now"
              message={error || 'New batches are added every week by our farmer groups. Please check back soon.'}
              action={<Link href="/about" className="btn-kh">How KrishiHaat works</Link>}
            />
          ) : (
            <div className="grid-cards">
              {batches.map((batch, i) => <BatchCard key={batch._id} batch={batch} index={i} />)}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="kh-section-alt" style={{ padding: '72px 0' }}>
        <div className="kh-container">
          <span className="kh-eyebrow">Simple &amp; fair</span>
          <h2 className="kh-heading">{t.howItWorks}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 22, marginTop: 36 }}>
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                className="kh-card lift-card"
                style={{ padding: 28 }}
                initial={{ opacity: 0, y: 36, rotateX: 10 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: [0.2, 0.75, 0.25, 1] }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="stat-icon" style={{ marginBottom: 16 }}><step.icon size={24} /></div>
                  <span className="step-number">0{i + 1}</span>
                </div>
                <small style={{ fontWeight: 800, color: 'var(--kh-amber-dark)', letterSpacing: '.08em' }}>STEP {i + 1}</small>
                <h3 style={{ margin: '6px 0 8px' }}>{step.title}</h3>
                <p style={{ margin: 0, color: 'var(--kh-muted)', lineHeight: 1.65 }}>{step.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Crops in season */}
      {crops.length > 0 && (
        <section className="kh-section">
          <div className="kh-container">
            <span className="kh-eyebrow">Seasonal calendar</span>
            <h2 className="kh-heading">{t.cropsInSeason}</h2>
            <p className="kh-subheading" style={{ marginBottom: 34 }}>What our farmer groups are harvesting and pre-selling this season.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 22 }}>
              {crops.map((crop) => (
                <Link key={crop._id} href={`/batches?search=${encodeURIComponent(crop.name)}`} className="kh-card lift-card crop-card" style={{ display: 'block' }}>
                  <div style={{ overflow: 'hidden' }}>
                    <SafeImage src={crop.image} alt={crop.name} style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }} />
                  </div>
                  <div style={{ padding: 18 }}>
                    <span className="badge-kh badge-role">{crop.category}</span>
                    <h3 style={{ margin: '10px 0 4px' }}>{crop.name}</h3>
                    <small style={{ color: 'var(--kh-muted)', fontWeight: 650 }}>Season: {crop.season || 'Year round'}</small>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why + testimonials */}
      <section style={{ padding: '0 0 72px' }}>
        <div className="kh-container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 22, marginBottom: 54 }}>
            {[
              { icon: BadgeCheck, title: 'Verified farmer groups', text: 'Every operator is verified by our admin before they can list a single kilogram.' },
              { icon: HandCoins, title: 'Fair price, both sides', text: 'Farmers earn more than the middleman price; buyers pay less than the city market.' },
              { icon: ShieldCheck, title: 'Secure payment & refunds', text: 'SSLCommerz payments are validated on our server. If a harvest fails, paid orders become refund pending.' },
            ].map((item) => (
              <div key={item.title} className="kh-card lift-card" style={{ padding: 28 }}>
                <div className="stat-icon" style={{ marginBottom: 14 }}><item.icon size={24} /></div>
                <h3 style={{ margin: '0 0 8px' }}>{item.title}</h3>
                <p style={{ margin: 0, color: 'var(--kh-muted)', lineHeight: 1.65 }}>{item.text}</p>
              </div>
            ))}
          </div>

          <span className="kh-eyebrow">From our community</span>
          <h2 className="kh-heading" style={{ marginBottom: 32 }}>Buyers &amp; farmers, in their words</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 22 }}>
            {TESTIMONIALS.map((item) => (
              <figure key={item.name} className="kh-card lift-card" style={{ padding: 28, margin: 0 }}>
                <Quote size={26} color="#f4a259" />
                <blockquote style={{ margin: '14px 0 18px', lineHeight: 1.7, color: 'var(--kh-muted)' }}>{item.text}</blockquote>
                <figcaption><b>{item.name}</b><br /><small style={{ color: 'var(--kh-muted)' }}>{item.place}</small></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
