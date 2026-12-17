'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';
import { signIn, useSession } from '@/lib/auth-client';
import { dashboardPathForRole } from '@/lib/constants';
import { Logo } from '@/components/ui';

function safeNext(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));
  const { data: session, isPending } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(next || dashboardPathForRole(session.user.role));
    }
  }, [isPending, session, next, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    const { data, error } = await signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      toast.error(error.message || 'Invalid email or password.');
      return;
    }
    toast.success(`Welcome back, ${data.user.name}!`);
    router.push(next || dashboardPathForRole(data.user.role));
    router.refresh();
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const { error } = await signIn.social({
      provider: 'google',
      callbackURL: next || '/dashboard',
    });
    if (error) {
      setGoogleLoading(false);
      toast.error(error.message || 'Google login is not configured yet.');
    }
  };

  return (
    <div className="kh-container" style={{ padding: '64px 0 84px', maxWidth: 480 }}>
      <div style={{ textAlign: 'center', marginBottom: 26 }}>
        <Logo />
        <h1 className="kh-heading" style={{ marginTop: 18 }}>Welcome back</h1>
        <p className="kh-subheading" style={{ margin: '0 auto' }}>Log in to pre-order harvests or manage your farm batches.</p>
      </div>

      <form className="kh-card" style={{ padding: 30, display: 'grid', gap: 18 }} onSubmit={handleSubmit} noValidate>
        <div>
          <label className="kh-label" htmlFor="email">Email</label>
          <input id="email" type="email" className="kh-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <div className="field-error">{errors.email}</div>}
        </div>
        <div>
          <label className="kh-label" htmlFor="password">Password</label>
          <input id="password" type="password" className="kh-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>
        <button type="submit" className="btn-kh" disabled={loading}>
          <LogIn size={18} /> {loading ? 'Logging in…' : 'Login'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: 'var(--kh-muted)', fontWeight: 700, fontSize: '.85rem' }}>
          <span style={{ flex: 1, height: 1, background: 'var(--kh-border)' }} /> OR <span style={{ flex: 1, height: 1, background: 'var(--kh-border)' }} />
        </div>

        <button type="button" className="btn-kh-outline" onClick={handleGoogle} disabled={googleLoading}>
          <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z"/>
          </svg>
          {googleLoading ? 'Redirecting to Google…' : 'Continue with Google'}
        </button>

        <p style={{ textAlign: 'center', margin: 0, color: 'var(--kh-muted)' }}>
          New to KrishiHaat? <Link href="/register" style={{ color: 'var(--kh-green-700)', fontWeight: 800 }}>Create an account</Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="kh-container" style={{ padding: 80, textAlign: 'center' }}><span className="spinner" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
