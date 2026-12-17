import Link from 'next/link';
import { Home, Sprout } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="kh-container" style={{ padding: '90px 0', textAlign: 'center' }}>
      {/* Farm-themed illustration */}
      <svg width="280" height="190" viewBox="0 0 280 190" style={{ margin: '0 auto' }} aria-hidden="true">
        <circle cx="228" cy="42" r="26" fill="#f4a259" />
        <path d="M0 140 Q70 105 140 132 T280 126 V190 H0 Z" fill="#7fb069" />
        <path d="M0 162 Q90 132 180 156 T280 150 V190 H0 Z" fill="#2d6a4f" />
        <g stroke="#1b4332" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M140 140 V84" />
          <path d="M140 104 C112 104 96 84 94 58 C122 60 140 78 140 104Z" fill="#40916c" />
          <path d="M140 92 C168 92 184 72 186 46 C158 48 140 66 140 92Z" fill="#52b788" />
        </g>
        <text x="52" y="86" fontFamily="Georgia,serif" fontSize="44" fontWeight="bold" fill="#1b4332">404</text>
      </svg>
      <h1 className="kh-heading" style={{ marginTop: 18 }}>This field is empty</h1>
      <p className="kh-subheading" style={{ margin: '0 auto 28px' }}>
        The page you are looking for has not been planted here. It may have been harvested,
        moved, or never existed.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/" className="btn-kh"><Home size={18} /> Back to Home</Link>
        <Link href="/batches" className="btn-kh-outline"><Sprout size={18} /> Browse Harvests</Link>
      </div>
    </div>
  );
}
