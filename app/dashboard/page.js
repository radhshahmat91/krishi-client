'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { dashboardPathForRole } from '@/lib/constants';

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  useEffect(() => {
    if (!isPending && session?.user) router.replace(dashboardPathForRole(session.user.role));
  }, [isPending, session, router]);
  return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <div className="spinner" style={{ margin: '0 auto 16px', width: 40, height: 40, borderWidth: 5 }} />
      <p style={{ color: 'var(--kh-muted)', fontWeight: 700 }}>Opening your dashboard…</p>
    </div>
  );
}
