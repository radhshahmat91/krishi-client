import Link from 'next/link';
import { BadgeCheck, CreditCard, HandCoins, Leaf, MousePointerClick, ShoppingBasket, Truck } from 'lucide-react';
import { SafeImage } from '@/components/ui';
import PageHero3D from '@/components/PageHero3D';

export const metadata = { title: 'About KrishiHaat — How it works' };

export default function AboutPage() {
  return (
    <>
      <PageHero3D
        eyebrow="About KrishiHaat"
        title="Cutting out the middlemen between Bangladeshi farmers and city buyers"
      />
      <div className="kh-container" style={{ padding: '48px 0 80px' }}>
      <p className="kh-subheading" style={{ fontSize: '1.06rem', maxWidth: 780 }}>
        Mangoes, lychees, aromatic rice, honey and river fish pass through three or four middlemen
        before they reach a city buyer. Farmers receive a low price, and buyers pay more for produce
        they cannot trace. KrishiHaat changes the order of things: the harvest is sold
        <b> before it is picked</b>. The farmer knows the demand and is paid in advance;
        the buyer receives fresh produce at a fair price, straight from the source.
      </p>

      <SafeImage
        src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80"
        alt="Golden harvest field in Bangladesh"
        style={{ width: '100%', height: 380, objectFit: 'cover', borderRadius: 26, margin: '40px 0', display: 'block' }}
      />

      <h2 className="kh-heading">How it works</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 22, margin: '30px 0 56px' }}>
        {[
          { icon: BadgeCheck, title: '1. Operators get verified', text: 'Farmer groups register as operators. Our admin verifies them before they can list a batch.' },
          { icon: Leaf, title: '2. A harvest batch is posted', text: 'For example: “Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, ৳120/kg”.' },
          { icon: MousePointerClick, title: '3. Buyers pre-order in kg', text: 'Choose a batch, enter your kilograms and delivery details, and see the live price summary.' },
          { icon: CreditCard, title: '4. Pay securely online', text: 'Payment goes through SSLCommerz and is validated on our server before kilograms are reserved.' },
          { icon: ShoppingBasket, title: '5. Harvest day', text: 'The operator picks only what is sold — less waste, fresher produce, better income.' },
          { icon: Truck, title: '6. Delivered to your door', text: 'Batch status moves Open → Dispatched → Delivered, and your order follows it.' },
        ].map((step) => (
          <div key={step.title} className="kh-card" style={{ padding: 26 }}>
            <div className="stat-icon" style={{ marginBottom: 14 }}><step.icon size={24} /></div>
            <h3 style={{ margin: '0 0 8px' }}>{step.title}</h3>
            <p style={{ margin: 0, color: 'var(--kh-muted)', lineHeight: 1.65 }}>{step.text}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 22 }}>
        <div className="kh-card" style={{ padding: 30 }}>
          <HandCoins size={30} color="#2d6a4f" />
          <h3>Fair for farmers</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.7 }}>
            Pre-payment means no distress sales and no loans from middlemen. Knowing demand in
            advance also means less produce rots unsold in the field.
          </p>
        </div>
        <div className="kh-card" style={{ padding: 30 }}>
          <BadgeCheck size={30} color="#2d6a4f" />
          <h3>Traceable for buyers</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.7 }}>
            Every batch names the farm, district and harvest date. If a harvest fails because of
            flood or storm, paid orders are marked refund pending — you are never left guessing.
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: 60 }}>
        <h2 className="kh-heading">Ready to taste the difference?</h2>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
          <Link href="/batches" className="btn-kh">Browse Harvests</Link>
          <Link href="/register" className="btn-kh-outline">Sell Your Harvest</Link>
        </div>
      </div>
      </div>
    </>
  );
}
