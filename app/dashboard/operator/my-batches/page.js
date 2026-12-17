'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Pencil, PlusCircle, Trash2, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch, publicFetch } from '@/lib/api';
import { DISTRICTS } from '@/lib/constants';
import { formatBDT, formatDate } from '@/lib/format';
import { ConfirmModal, EmptyState, Modal, SafeImage, StatusBadge } from '@/components/ui';

export default function MyBatchesPage() {
  const [batches, setBatches] = useState(null);
  const [crops, setCrops] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [confirm, setConfirm] = useState(null); // { type: 'delete'|'cancel', batch }
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch('/api/batches/my')
      .then((res) => setBatches(res.data))
      .catch((err) => { toast.error(err.message); setBatches([]); });
  }, []);

  useEffect(() => {
    load();
    publicFetch('/api/crops?active=true').then((res) => setCrops(res.data)).catch(() => {});
  }, [load]);

  const openEdit = (batch) => {
    setEditing(batch);
    setEditForm({
      cropId: batch.cropId,
      title: batch.title,
      description: batch.description || '',
      image: batch.image || '',
      district: batch.district,
      harvestDate: batch.harvestDate ? new Date(batch.harvestDate).toISOString().slice(0, 10) : '',
      totalKg: batch.totalKg,
      pricePerKg: batch.pricePerKg,
      minOrderKg: batch.minOrderKg,
      deliveryCharge: batch.deliveryCharge,
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch(`/api/batches/${editing._id}`, {
        method: 'PATCH',
        body: {
          ...editForm,
          totalKg: Number(editForm.totalKg),
          pricePerKg: Number(editForm.pricePerKg),
          minOrderKg: Number(editForm.minOrderKg),
          deliveryCharge: Number(editForm.deliveryCharge),
        },
      });
      toast.success('Batch updated.');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (batch, status) => {
    setBusy(true);
    try {
      await apiFetch(`/api/batches/${batch._id}/status`, { method: 'PATCH', body: { status } });
      toast.success(`Batch marked as ${status}. Orders updated too.`);
      setConfirm(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteBatch = async (batch) => {
    setBusy(true);
    try {
      await apiFetch(`/api/batches/${batch._id}`, { method: 'DELETE' });
      toast.success('Batch deleted.');
      setConfirm(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const setEdit = (key) => (e) => setEditForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 28 }}>
        <div>
          <span className="kh-eyebrow">Operator dashboard</span>
          <h1 className="kh-heading" style={{ marginBottom: 0 }}>My Batches</h1>
        </div>
        <Link href="/dashboard/operator/add-batch" className="btn-kh"><PlusCircle size={18} /> Add a Batch</Link>
      </div>

      {batches === null ? (
        <div className="skeleton" style={{ height: 340 }} />
      ) : batches.length === 0 ? (
        <EmptyState
          title="No batches yet"
          message="Create your first harvest batch and buyers can start pre-ordering kilograms."
          action={<Link href="/dashboard/operator/add-batch" className="btn-kh">Add a Batch</Link>}
        />
      ) : (
        <div className="kh-table-wrap">
          <table className="kh-table">
            <thead>
              <tr><th>Batch</th><th>Crop</th><th>Harvest</th><th>Sold / Total</th><th>Price</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 220 }}>
                      <SafeImage src={batch.image} alt={batch.title} className="thumb" />
                      <b style={{ lineHeight: 1.35 }}>{batch.title}</b>
                    </div>
                  </td>
                  <td>{batch.cropName}</td>
                  <td>{formatDate(batch.harvestDate)}</td>
                  <td>{batch.totalKg - batch.availableKg} / {batch.totalKg} kg</td>
                  <td>{formatBDT(batch.pricePerKg)}/kg</td>
                  <td><StatusBadge status={batch.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', minWidth: 250 }}>
                      <Link href={`/dashboard/operator/my-batches/${batch._id}`} className="btn-kh-outline btn-sm">
                        <Eye size={15} /> Orders
                      </Link>
                      {batch.status === 'open' && (
                        <>
                          <button className="btn-kh-outline btn-sm" onClick={() => openEdit(batch)}><Pencil size={15} /> Edit</button>
                          <button className="btn-kh btn-sm" onClick={() => changeStatus(batch, 'dispatched')} disabled={busy}>
                            <Truck size={15} /> Mark Dispatched
                          </button>
                          <button className="btn-kh-danger btn-sm" onClick={() => setConfirm({ type: 'cancel', batch })}>
                            <XCircle size={15} /> Cancel Batch
                          </button>
                        </>
                      )}
                      {batch.status === 'dispatched' && (
                        <button className="btn-kh btn-sm" onClick={() => changeStatus(batch, 'delivered')} disabled={busy}>
                          <CheckCircle2 size={15} /> Mark Delivered
                        </button>
                      )}
                      <button className="btn-kh-ghost btn-sm" onClick={() => setConfirm({ type: 'delete', batch })} title="Delete batch">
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

      {/* Edit modal */}
      <Modal open={Boolean(editing)} title="Edit batch" onClose={() => setEditing(null)} wide>
        {editing && (
          <form onSubmit={saveEdit} style={{ display: 'grid', gap: 16 }}>
            <p style={{ margin: 0, color: 'var(--kh-muted)', lineHeight: 1.6 }}>
              Sold so far: <b>{editing.totalKg - editing.availableKg} kg</b>. Total kg cannot go below that.
            </p>
            <div className="form-grid">
              <div>
                <label className="kh-label">Crop</label>
                <select className="kh-select" value={editForm.cropId} onChange={setEdit('cropId')}>
                  {crops.map((crop) => <option key={crop._id} value={crop._id}>{crop.name}</option>)}
                  {!crops.some((c) => c._id === editForm.cropId) && <option value={editForm.cropId}>{editing.cropName}</option>}
                </select>
              </div>
              <div>
                <label className="kh-label">District</label>
                <select className="kh-select" value={editForm.district} onChange={setEdit('district')}>
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="kh-label">Title</label>
              <input className="kh-input" value={editForm.title} onChange={setEdit('title')} required />
            </div>
            <div>
              <label className="kh-label">Description</label>
              <textarea className="kh-textarea" rows={3} value={editForm.description} onChange={setEdit('description')} />
            </div>
            <div className="form-grid">
              <div>
                <label className="kh-label">Image URL</label>
                <input className="kh-input" value={editForm.image} onChange={setEdit('image')} />
              </div>
              <div>
                <label className="kh-label">Harvest date</label>
                <input type="date" className="kh-input" value={editForm.harvestDate} onChange={setEdit('harvestDate')} required />
              </div>
              <div>
                <label className="kh-label">Total kg</label>
                <input type="number" min="1" className="kh-input" value={editForm.totalKg} onChange={setEdit('totalKg')} required />
              </div>
              <div>
                <label className="kh-label">Price per kg (BDT)</label>
                <input type="number" min="1" className="kh-input" value={editForm.pricePerKg} onChange={setEdit('pricePerKg')} required />
              </div>
              <div>
                <label className="kh-label">Minimum order (kg)</label>
                <input type="number" min="1" className="kh-input" value={editForm.minOrderKg} onChange={setEdit('minOrderKg')} required />
              </div>
              <div>
                <label className="kh-label">Delivery charge (BDT)</label>
                <input type="number" min="0" className="kh-input" value={editForm.deliveryCharge} onChange={setEdit('deliveryCharge')} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn-kh-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn-kh" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        open={confirm?.type === 'delete'}
        title="Delete this batch?"
        message={`“${confirm?.batch?.title}” will be permanently deleted. Batches with confirmed orders cannot be deleted.`}
        confirmLabel="Delete batch"
        danger
        loading={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() => deleteBatch(confirm.batch)}
      />
      <ConfirmModal
        open={confirm?.type === 'cancel'}
        title="Cancel this batch?"
        message="Use this only if the harvest has failed (flood, storm). All paid orders will become cancelled with payment status “Refund Pending”, and buyers must be refunded."
        confirmLabel="Cancel batch"
        danger
        loading={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() => changeStatus(confirm.batch, 'cancelled')}
      />
    </>
  );
}
