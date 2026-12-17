'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { CATEGORIES } from '@/lib/constants';
import { ConfirmModal, EmptyState, Modal, SafeImage } from '@/components/ui';

const EMPTY = { name: '', category: 'Fruit', image: '', season: '', description: '' };

export default function ManageCropsPage() {
  const [crops, setCrops] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch('/api/crops')
      .then((res) => setCrops(res.data))
      .catch((err) => { toast.error(err.message); setCrops([]); });
  }, []);

  useEffect(load, [load]);
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (crop) => {
    setEditing(crop);
    setForm({ name: crop.name, category: crop.category, image: crop.image || '', season: crop.season || '', description: crop.description || '' });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Crop name is required.'); return; }
    setBusy(true);
    try {
      if (editing) {
        await apiFetch(`/api/crops/${editing._id}`, { method: 'PATCH', body: form });
        toast.success('Crop updated.');
      } else {
        await apiFetch('/api/crops', { method: 'POST', body: form });
        toast.success('Crop created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (crop) => {
    try {
      await apiFetch(`/api/crops/${crop._id}`, { method: 'PATCH', body: { isActive: !crop.isActive } });
      toast.success(crop.isActive ? 'Crop deactivated. Operators can no longer create batches from it.' : 'Crop activated.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/crops/${deleting._id}`, { method: 'DELETE' });
      toast.success('Crop deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 28 }}>
        <div>
          <span className="kh-eyebrow">Admin dashboard</span>
          <h1 className="kh-heading" style={{ marginBottom: 0 }}>Manage Crops</h1>
        </div>
        <button className="btn-kh" onClick={openAdd}><PlusCircle size={18} /> Add Crop</button>
      </div>

      {crops === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : crops.length === 0 ? (
        <EmptyState title="No crops yet" message="Add the first crop so operators can create harvest batches from it." action={<button className="btn-kh" onClick={openAdd}>Add Crop</button>} />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead><tr><th>Crop</th><th>Category</th><th>Season</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {crops.map((crop) => (
                <tr key={crop._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 210 }}>
                      <SafeImage src={crop.image} alt={crop.name} className="thumb" />
                      <b>{crop.name}</b>
                    </div>
                  </td>
                  <td>{crop.category}</td>
                  <td>{crop.season || '—'}</td>
                  <td><span className={`badge-kh badge-${crop.isActive ? 'active' : 'inactive'}`}>{crop.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', minWidth: 260 }}>
                      <button className="btn-kh-outline btn-sm" onClick={() => openEdit(crop)}><Pencil size={15} /> Edit</button>
                      <button className="btn-kh-outline btn-sm" onClick={() => toggleActive(crop)}>
                        {crop.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className="btn-kh-ghost btn-sm" onClick={() => setDeleting(crop)} title="Delete crop">
                        <Trash2 size={16} color="#b3261e" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit crop' : 'Add a crop'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} style={{ display: 'grid', gap: 16 }}>
          <div>
            <label className="kh-label">Crop name *</label>
            <input className="kh-input" value={form.name} onChange={set('name')} placeholder="e.g. Himsagar Mango" required />
          </div>
          <div className="form-grid">
            <div>
              <label className="kh-label">Category *</label>
              <select className="kh-select" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="kh-label">Season</label>
              <input className="kh-input" value={form.season} onChange={set('season')} placeholder="e.g. May to July" />
            </div>
          </div>
          <div>
            <label className="kh-label">Image URL</label>
            <input className="kh-input" value={form.image} onChange={set('image')} placeholder="https://…" />
          </div>
          <div>
            <label className="kh-label">Description</label>
            <textarea className="kh-textarea" rows={3} value={form.description} onChange={set('description')} placeholder="Short description of the crop" />
          </div>
          {form.image && <SafeImage src={form.image} alt="Crop preview" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 14 }} />}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn-kh-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-kh" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create crop'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete this crop?"
        message={`“${deleting?.name}” will be permanently deleted. If any batch uses this crop, deletion will be refused — deactivate it instead.`}
        confirmLabel="Delete crop"
        danger
        loading={busy}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
      />
    </>
  );
}
