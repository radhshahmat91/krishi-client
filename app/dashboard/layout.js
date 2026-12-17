'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BarChart3, CreditCard, Home, LayoutDashboard, Leaf, LogOut, Menu,
  Package, PlusCircle, Receipt, ShieldCheck, Sprout, Tractor, UserCircle, Users, X,
} from 'lucide-react';
import { signOut, useSession } from '@/lib/auth-client';
import { dashboardPathForRole, roleLabel } from '@/lib/constants';
import { Avatar, Logo } from '@/components/ui';

const MENUS = {
  user: [
    { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/user/orders', label: 'My Orders', icon: Package },
    { href: '/dashboard/user/payments', label: 'Payment History', icon: CreditCard },
    { href: '/batches', label: 'Browse Harvests', icon: Sprout },
  ],
  operator: [
    { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/operator/add-batch', label: 'Add a Batch', icon: PlusCircle },
    { href: '/dashboard/operator/my-batches', label: 'My Batches', icon: Tractor },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview Analytics', icon: BarChart3 },
    { href: '/dashboard/admin/crops', label: 'Manage Crops', icon: Leaf },
    { href: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
    { href: '/dashboard/admin/batches', label: 'All Batches', icon: Package },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: Receipt },
  ],
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Protect every dashboard route. While the session is loading we show a
  // spinner instead of redirecting, so a logged-in user who reloads a
  // private route is never bounced to /login.
  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const role = user.role || 'user';
    const section = pathname.startsWith('/dashboard/admin')
      ? 'admin'
      : pathname.startsWith('/dashboard/operator')
        ? 'operator'
        : pathname.startsWith('/dashboard/user')
          ? 'user'
          : null;
    if (section && section !== role) {
      toast.error('That dashboard belongs to another role.');
      router.replace(dashboardPathForRole(role));
    }
  }, [isPending, user, pathname, router]);

  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  if (isPending || !user) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px', width: 42, height: 42, borderWidth: 5 }} />
          <p style={{ color: 'var(--kh-muted)', fontWeight: 700 }}>Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  const role = user.role || 'user';
  const menu = [...(MENUS[role] || MENUS.user), { href: '/dashboard/profile', label: 'Profile', icon: UserCircle }];
  const isActive = (href) => pathname === href || (href !== '/batches' && pathname.startsWith(`${href}/`));

  const handleLogout = async () => {
    await signOut();
    toast.success('Logged out. See you soon!');
    router.push('/');
    router.refresh();
  };

  return (
    <div className="dash-shell">
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 6px 20px' }}>
          <Link href="/"><Logo light /></Link>
          <button className="btn-kh-ghost" style={{ color: '#fff' }} onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '0 10px 16px', borderBottom: '1px solid rgba(255,255,255,.14)', marginBottom: 16 }}>
          <span className="badge-kh badge-role">{roleLabel(role)} Dashboard</span>
          {role === 'operator' && (
            <div style={{ marginTop: 10, fontSize: '.85rem', color: '#b7e4c7', display: 'flex', gap: 7, alignItems: 'center' }}>
              <ShieldCheck size={15} /> {user.isVerified ? 'Verified operator' : 'Waiting for verification'}
            </div>
          )}
        </div>

        <nav style={{ display: 'grid', gap: 4 }}>
          {menu.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? 'active' : ''}>
              <item.icon size={19} /> {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', display: 'grid', gap: 4, paddingTop: 24 }}>
          <Link href="/"><Home size={19} /> Back to Home</Link>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 11, padding: '11px 14px', borderRadius: 12,
              fontWeight: 650, fontSize: '.94rem', color: '#d8f3dc', background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'left', width: '100%',
            }}
          >
            <LogOut size={19} /> Logout
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <div className="dash-topbar">
          <button className="btn-kh-ghost" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <Link href="/" className="btn-kh-ghost btn-sm"><Home size={17} /> Home</Link>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ textAlign: 'right' }}>
              <b style={{ display: 'block', lineHeight: 1.2 }}>{user.name}</b>
              <span className="badge-kh badge-role" style={{ marginTop: 3 }}>{roleLabel(role)}</span>
            </div>
            <Avatar user={user} size={44} />
          </div>
        </div>
        <div className="dash-content">{children}</div>
      </div>
    </div>
  );
}
