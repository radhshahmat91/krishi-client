'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { LayoutDashboard, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';
import { dashboardPathForRole, roleLabel } from '@/lib/constants';
import { useLanguage } from './LanguageProvider';
import { Avatar, Logo } from './ui';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const { lang, t, toggleLang } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => { setMobileOpen(false); setDropdownOpen(false); }, [pathname]);

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('krishihaat-theme', next);
    setDark(!dark);
  };

  const handleLogout = async () => {
    await signOut();
    toast.success('Logged out. See you soon!');
    router.push('/');
    router.refresh();
  };

  const links = [
    { href: '/', label: t.home },
    { href: '/batches', label: t.batches },
    { href: '/ai-assistant', label: t.ai },
    { href: '/about', label: t.about },
  ];
  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="kh-navbar">
      <div className="kh-container" style={{ display: 'flex', alignItems: 'center', gap: 18, height: 72 }}>
        <Link href="/" aria-label="KrishiHaat home"><Logo /></Link>

        <nav style={{ display: 'flex', gap: 4, marginLeft: 14 }} className="hidden lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={`nav-link ${isActive(link.href) ? 'active' : ''}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn-kh-ghost btn-sm" onClick={toggleLang} title="Bangla / English">
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>
          <button className="btn-kh-ghost btn-sm" onClick={toggleTheme} title="Dark / light mode" aria-label="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {!isPending && !user && (
            <span className="hidden sm:flex" style={{ gap: 8 }}>
              <Link href="/login" className="btn-kh-outline btn-sm">{t.login}</Link>
              <Link href="/register" className="btn-kh btn-sm">{t.register}</Link>
            </span>
          )}

          {!isPending && user && (
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                aria-label="Account menu"
              >
                <Avatar user={user} />
              </button>
              {dropdownOpen && (
                <div className="dropdown-panel">
                  <div style={{ padding: '4px 10px 12px', borderBottom: '1px solid var(--kh-border)', marginBottom: 8 }}>
                    <b style={{ display: 'block' }}>{user.name}</b>
                    <small style={{ color: 'var(--kh-muted)' }}>{user.email}</small>
                    <div style={{ marginTop: 7 }}><span className="badge-kh badge-role">{roleLabel(user.role)}</span></div>
                  </div>
                  <Link href={dashboardPathForRole(user.role)}><LayoutDashboard size={17} /> {t.dashboard}</Link>
                  <button onClick={handleLogout}><LogOut size={17} /> {t.logout}</button>
                </div>
              )}
            </div>
          )}

          <button
            className="btn-kh-ghost lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="kh-container lg:hidden" style={{ paddingBottom: 18, display: 'grid', gap: 6 }}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={`nav-link ${isActive(link.href) ? 'active' : ''}`}>
              {link.label}
            </Link>
          ))}
          {!user && (
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Link href="/login" className="btn-kh-outline" style={{ flex: 1 }}>{t.login}</Link>
              <Link href="/register" className="btn-kh" style={{ flex: 1 }}>{t.register}</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
