'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ShoppingBasket, Tractor, UserPlus } from 'lucide-react';
import { signUp, useSession } from '@/lib/auth-client';
import { DISTRICTS, dashboardPathForRole } from '@/lib/constants';
import { Logo } from '@/components/ui';

export function passwordErrors(password) {
  const errors = [];
  if (password.length < 6) errors.push('at least 6 characters');
  if (!/[A-Z]/.test(password)) errors.push('one uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('one lowercase letter');
  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', district: '', accountType: 'user', farmName: '', image: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) router.replace(dashboardPathForRole(session.user.role));
  }, [isPending, session, router]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    const pw = passwordErrors(form.password);
    if (pw.length) next.password = `Password needs ${pw.join(', ')}.`;
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    if (!form.district) next.district = 'Please choose your district.';
    if (form.accountType === 'operator' && !form.farmName.trim()) next.farmName = 'Farm / group name is required for operators.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const { data, error } = await signUp.email({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      image: form.image.trim() || undefined,
      role: form.accountType,
      phone: form.phone.trim(),
      district: form.district,
      farmName: form.accountType === 'operator' ? form.farmName.trim() : '',
    });
    setLoading(false);
    if (error) {
      toast.error(error.message || 'Registration failed. The email may already be in use.');
      return;
    }
    toast.success(
      form.accountType === 'operator'
        ? 'Welcome! Your operator account is waiting for admin verification.'
        : 'Welcome to KrishiHaat!'
    );
    router.push(dashboardPathForRole(data.user.role));
    router.refresh();
  };

  return (
    <div className="kh-container" style={{ padding: '56px 0 84px', maxWidth: 640 }}>
      <div style={{ textAlign: 'center', marginBottom: 26 }}>
        <Logo />
        <h1 className="kh-heading" style={{ marginTop: 18 }}>Join KrishiHaat</h1>
        <p className="kh-subheading" style={{ margin: '0 auto' }}>Buy harvests directly from farmers, or sell your own harvest before you pick it.</p>
      </div>

      <form className="kh-card" style={{ padding: 30, display: 'grid', gap: 18 }} onSubmit={handleSubmit} noValidate>
        <div>
          <span className="kh-label">Account type</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { value: 'user', icon: ShoppingBasket, title: 'User (Buyer)', text: 'Pre-order harvests in kg' },
              { value: 'operator', icon: Tractor, title: 'Operator', text: 'Farmer group selling harvests' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, accountType: option.value }))}
                style={{
                  padding: 18, borderRadius: 16, textAlign: 'left', cursor: 'pointer',
                  border: `2px solid ${form.accountType === option.value ? 'var(--kh-green-500)' : 'var(--kh-border)'}`,
                  background: form.accountType === option.value ? 'var(--kh-green-100)' : 'var(--kh-paper)',
                  color: 'var(--kh-ink)',
                }}
              >
                <option.icon size={24} color="#2d6a4f" />
                <b style={{ display: 'block', marginTop: 8 }}>{option.title}</b>
                <small style={{ color: 'var(--kh-muted)' }}>{option.text}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="form-grid">
          <div>
            <label className="kh-label" htmlFor="name">Full name *</label>
            <input id="name" className="kh-input" value={form.name} onChange={set('name')} placeholder="Your full name" autoComplete="name" />
            {errors.name && <div className="field-error">{errors.name}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="email">Email *</label>
            <input id="email" type="email" className="kh-input" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="password">Password *</label>
            <input id="password" type="password" className="kh-input" value={form.password} onChange={set('password')} placeholder="Min. 6 chars, upper + lowercase" autoComplete="new-password" />
            {form.password && passwordErrors(form.password).length > 0 && (
              <div className="field-error">Password needs {passwordErrors(form.password).join(', ')}.</div>
            )}
            {!form.password && errors.password && <div className="field-error">{errors.password}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="phone">Phone *</label>
            <input id="phone" className="kh-input" value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" autoComplete="tel" />
            {errors.phone && <div className="field-error">{errors.phone}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="district">District *</label>
            <select id="district" className="kh-select" value={form.district} onChange={set('district')}>
              <option value="">Choose district</option>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.district && <div className="field-error">{errors.district}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="image">Photo URL (optional)</label>
            <input id="image" className="kh-input" value={form.image} onChange={set('image')} placeholder="https://… (ImgBB or any image host)" />
          </div>
        </div>

        {form.accountType === 'operator' && (
          <div>
            <label className="kh-label" htmlFor="farmName">Farm / group name *</label>
            <input id="farmName" className="kh-input" value={form.farmName} onChange={set('farmName')} placeholder="e.g. Barind Mango Growers" />
            {errors.farmName && <div className="field-error">{errors.farmName}</div>}
            <small style={{ color: 'var(--kh-muted)', display: 'block', marginTop: 7, lineHeight: 1.55 }}>
              Operator accounts are verified by the admin before they can post harvest batches.
            </small>
          </div>
        )}

        <button type="submit" className="btn-kh" disabled={loading}>
          <UserPlus size={18} /> {loading ? 'Creating account…' : 'Create account'}
        </button>
        <p style={{ textAlign: 'center', margin: 0, color: 'var(--kh-muted)' }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--kh-green-700)', fontWeight: 800 }}>Login</Link>
        </p>
      </form>
    </div>
  );
}
