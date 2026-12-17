'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BadgeCheck, ShieldOff } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { roleLabel } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import { Avatar, EmptyState } from '@/components/ui';

const FILTERS = [
  { value: 'all', label: 'All users' },
  { value: 'user', label: 'Users' },
  { value: 'operator', label: 'Operators' },
  { value: 'admin', label: 'Admins' },
];

export default function ManageUsersPage() {
  const [users, setUsers] = useState(null);
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(() => {
    setUsers(null);
    apiFetch(`/api/admin/users${filter !== 'all' ? `?role=${filter}` : ''}`)
      .then((res) => setUsers(res.data))
      .catch((err) => { toast.error(err.message); setUsers([]); });
  }, [filter]);

  useEffect(load, [load]);

  const setVerified = async (user, isVerified) => {
    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}/verify`, { method: 'PATCH', body: { isVerified } });
      toast.success(isVerified ? `${user.farmName || user.name} is now verified and can post batches.` : 'Operator unverified.');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <span className="kh-eyebrow">Admin dashboard</span>
      <h1 className="kh-heading">Manage Users</h1>
      <p className="kh-subheading" style={{ marginBottom: 28 }}>
        Verify farmer groups so they can post harvest batches, or unverify them to pause selling.
      </p>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 24 }}>
        {FILTERS.map((f) => (
          <button key={f.value} className={filter === f.value ? 'btn-kh btn-sm' : 'btn-kh-outline btn-sm'} onClick={() => setFilter(f.value)}>
            {f.label}
          </button>
        ))}
      </div>

      {users === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : users.length === 0 ? (
        <EmptyState title="No users in this group" message="Try another role filter." />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>User</th><th>Role</th><th>District</th><th>Joined</th><th>Verification</th><th>Action</th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 230 }}>
                      <Avatar user={user} />
                      <div>
                        <b style={{ display: 'block' }}>{user.name}</b>
                        <small style={{ color: 'var(--kh-muted)' }}>{user.email}</small>
                        {user.farmName && <small style={{ display: 'block', color: 'var(--kh-muted)' }}>{user.farmName}</small>}
                      </div>
                    </div>
                  </td>
                  <td><span className="badge-kh badge-role">{roleLabel(user.role)}</span></td>
                  <td>{user.district || '—'}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    {user.role === 'operator' ? (
                      user.isVerified
                        ? <span className="badge-kh badge-verified">Verified</span>
                        : <span className="badge-kh badge-waiting">Waiting</span>
                    ) : (
                      <span style={{ color: 'var(--kh-muted)' }}>—</span>
                    )}
                  </td>
                  <td>
                    {user.role === 'operator' && (
                      user.isVerified ? (
                        <button className="btn-kh-outline btn-sm" disabled={busyId === user._id} onClick={() => setVerified(user, false)}>
                          <ShieldOff size={15} /> Unverify
                        </button>
                      ) : (
                        <button className="btn-kh btn-sm" disabled={busyId === user._id} onClick={() => setVerified(user, true)}>
                          <BadgeCheck size={15} /> Verify
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
