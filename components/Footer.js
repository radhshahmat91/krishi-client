import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { Logo } from './ui';

// The new X logo (not the old Twitter bird).
function XIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="kh-footer">
      <div className="kh-container" style={{ padding: '56px 0 28px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 36 }}>
          <div>
            <Logo light />
            <p style={{ lineHeight: 1.7, color: '#b7e4c7', maxWidth: 300 }}>
              Farm-to-home harvest pre-orders. Farmers know their demand before they pick,
              buyers get fresh produce at a fair price.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <a className="social-btn" href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17} /></a>
              <a className="social-btn" href="https://x.com" target="_blank" rel="noreferrer" aria-label="X"><XIcon /></a>
              <a className="social-btn" href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a>
              <a className="social-btn" href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginTop: 0 }}>Quick Links</h4>
            <div style={{ display: 'grid', gap: 10 }}>
              <Link href="/">Home</Link>
              <Link href="/batches">Harvest Batches</Link>
              <Link href="/ai-assistant">AI Assistant</Link>
              <Link href="/about">About / How it works</Link>
              <Link href="/register">Sell Your Harvest</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginTop: 0 }}>Crop Categories</h4>
            <div style={{ display: 'grid', gap: 10 }}>
              {CATEGORIES.map((c) => (
                <Link key={c} href={`/batches?category=${encodeURIComponent(c)}`}>{c}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginTop: 0 }}>Contact</h4>
            <div style={{ display: 'grid', gap: 12, color: '#b7e4c7' }}>
              <span style={{ display: 'flex', gap: 9 }}><Mail size={17} /> hello@krishihaat.com</span>
              <span style={{ display: 'flex', gap: 9 }}><Phone size={17} /> +880 1700-000000</span>
              <span style={{ display: 'flex', gap: 9 }}><MapPin size={17} /> Krishi Bhaban, Farmgate, Dhaka 1215</span>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.15)', marginTop: 40, paddingTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', color: '#95d5b2', fontSize: '.9rem' }}>
          <span>© {new Date().getFullYear()} KrishiHaat. Grown with care in Bangladesh.</span>
          <span>Pre-order · Pay securely · Harvest fresh</span>
        </div>
      </div>
    </footer>
  );
}
