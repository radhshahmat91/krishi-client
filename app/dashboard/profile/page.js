'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, ShieldCheck } from 'lucide-react';
import { updateUser, useSession } from '@/lib/auth-client';
import { DISTRICTS, roleLabel } from '@/lib/constants';
import { Avatar } from '@/components/ui';

export default function ProfilePage() {
  const { data: session, refetch } = useSession();
  const user = session?.user;
  const [form, setForm] = useState({ name: '', image: '', phone: '', district: '', address: '', farmName: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        image: user.image || '',
        phone: user.phone || '',
        district: user.district || '',
        address: user.address || '',
        farmName: user.farmName || '',
      });
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required.'); return; }
    setLoading(true);
    const { error } = await updateUser({
      name: form.name.trim(),
      image: form.image.trim(),
      phone: form.phone.trim(),
      district: form.district,
      address: form.address.trim(),
      ...(user.role === 'operator' ? { farmName: form.farmName.trim() } : {}),
    });
    setLoading(false);
    if (error) {
      toast.error(error.message || 'Could not update your profile.');
      return;
    }
    await refetch();
    toast.success('Profile updated. Your new name and photo are live everywhere.');
  };

  if (!user) return <div className="skeleton" style={{ height: 420 }} />;

  return (
    <>
      <span className="kh-eyebrow">All roles</span>
      <h1 className="kh-heading">My Profile</h1>
      <p className="kh-subheading" style={{ marginBottom: 30 }}>Keep your contact and delivery details up to date.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24, alignItems: 'start' }}>
        <div className="kh-card" style={{ padding: 30, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar user={{ ...user, image: form.image || user.image, name: form.name || user.name }} size={104} />
          </div>
          <h2 style={{ margin: '18px 0 4px' }}>{user.name}</h2>
          <p style={{ color: 'var(--kh-muted)', margin: '0 0 14px' }}>{user.email}</p>
          <span className="badge-kh badge-role">{roleLabel(user.role)}</span>
          {user.role === 'operator' && (
            <div style={{ marginTop: 14, display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', fontWeight: 700, color: user.isVerified ? 'var(--kh-green-700)' : '#92400e' }}>
              <ShieldCheck size={18} /> {user.isVerified ? 'Verified operator' : 'Waiting for verification'}
            </div>
          )}
          {user.farmName && <p style={{ color: 'var(--kh-muted)' }}>{user.farmName} · {user.district}</p>}
        </div>

        <form className="kh-card" style={{ padding: 30, display: 'grid', gap: 18 }} onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label className="kh-label" htmlFor="name">Name *</label>
              <input id="name" className="kh-input" value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label className="kh-label" htmlFor="email">Email (read-only)</label>
              <input id="email" className="kh-input" value={user.email} readOnly />
            </div>
            <div>
              <label className="kh-label" htmlFor="image">Photo URL</label>
              <input id="image" className="kh-input" value={form.image} onChange={set('image')} placeholder="https://… (ImgBB or any image host)" />
            </div>
            <div>
              <label className="kh-label" htmlFor="phone">Phone</label>
              <input id="phone" className="kh-input" value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label className="kh-label" htmlFor="district">District</label>
              <select id="district" className="kh-select" value={form.district} onChange={set('district')}>
                <option value="">Choose district</option>
                {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="kh-label">Role (read-only)</label>
              <input className="kh-input" value={roleLabel(user.role)} readOnly />
            </div>
          </div>
          {user.role === 'operator' && (
            <div>
              <label className="kh-label" htmlFor="farmName">Farm / group name</label>
              <input id="farmName" className="kh-input" value={form.farmName} onChange={set('farmName')} />
            </div>
          )}
          <div>
            <label className="kh-label" htmlFor="address">{user.role === 'operator' ? 'Farm address' : 'Delivery address'}</label>
            <textarea id="address" className="kh-textarea" rows={3} value={form.address} onChange={set('address')} />
          </div>
          <button type="submit" className="btn-kh" disabled={loading}>
            <Save size={18} /> {loading ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>
    </>
  );
}
