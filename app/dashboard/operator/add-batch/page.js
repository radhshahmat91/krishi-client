'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { AlertTriangle, PlusCircle, Sparkles, Wand2 } from 'lucide-react';
import { apiFetch, publicFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { DISTRICTS } from '@/lib/constants';
import { SafeImage } from '@/components/ui';

export default function AddBatchPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [crops, setCrops] = useState([]);
  const [form, setForm] = useState({
    cropId: '', title: '', description: '', image: '', district: user?.district || '',
    harvestDate: '', totalKg: '', pricePerKg: '', minOrderKg: '5', deliveryCharge: '80', keywords: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState('');
  const [priceSuggestion, setPriceSuggestion] = useState('');

  useEffect(() => {
    publicFetch('/api/crops?active=true')
      .then((res) => setCrops(res.data))
      .catch((err) => toast.error(err.message));
  }, []);

  useEffect(() => {
    if (user?.district) setForm((prev) => ({ ...prev, district: prev.district || user.district }));
  }, [user]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const selectedCrop = crops.find((c) => c._id === form.cropId);

  const runAi = async (kind) => {
    if (!selectedCrop) { toast.error('Choose a crop first.'); return; }
    if (!form.district) { toast.error('Choose the district first.'); return; }
    setAiLoading(kind);
    try {
      if (kind === 'describe') {
        const res = await apiFetch('/api/ai/describe', {
          method: 'POST',
          body: { cropName: selectedCrop.name, district: form.district, keywords: form.keywords, farmName: user.farmName },
        });
        setForm((prev) => ({ ...prev, description: res.data.description }));
        toast.success('AI description written — edit it as you like.');
      } else {
        const res = await apiFetch('/api/ai/price-suggestion', {
          method: 'POST',
          body: { cropName: selectedCrop.name, category: selectedCrop.category, district: form.district, season: selectedCrop.season },
        });
        setPriceSuggestion(res.data.suggestion);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAiLoading('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.cropId) next.cropId = 'Choose a crop.';
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.district) next.district = 'Choose the district.';
    if (!form.harvestDate) next.harvestDate = 'Harvest date is required.';
    else if (new Date(form.harvestDate) <= new Date()) next.harvestDate = 'Harvest date must be in the future.';
    ['totalKg', 'pricePerKg', 'minOrderKg'].forEach((key) => {
      if (!(Number(form[key]) > 0)) next[key] = 'Must be a positive number.';
    });
    if (!(Number(form.deliveryCharge) >= 0) || form.deliveryCharge === '') next.deliveryCharge = 'Delivery charge cannot be negative.';
    if (Number(form.minOrderKg) > Number(form.totalKg)) next.minOrderKg = 'Minimum order cannot exceed total kg.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await apiFetch('/api/batches', {
        method: 'POST',
        body: {
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          district: form.district,
          harvestDate: form.harvestDate,
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        },
      });
      toast.success('Harvest batch created and open for pre-orders!');
      router.push('/dashboard/operator/my-batches');
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  if (!isPending && user && !user.isVerified) {
    return (
      <>
        <span className="kh-eyebrow">Operator dashboard</span>
        <h1 className="kh-heading">Add a Batch</h1>
        <div className="alert-banner" style={{ marginTop: 26 }}>
          <AlertTriangle size={22} style={{ flexShrink: 0 }} />
          <span>Your account is waiting for admin verification. You can create batches after you are verified.</span>
        </div>
        <Link href="/dashboard/operator" className="btn-kh-outline" style={{ marginTop: 24 }}>Back to overview</Link>
      </>
    );
  }

  return (
    <>
      <span className="kh-eyebrow">Operator dashboard</span>
      <h1 className="kh-heading">Add a Harvest Batch</h1>
      <p className="kh-subheading" style={{ marginBottom: 30 }}>
        List an upcoming harvest. Buyers pre-order kilograms and pay before you pick.
      </p>

      <form className="kh-card" style={{ padding: 30, display: 'grid', gap: 18 }} onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div>
            <label className="kh-label" htmlFor="crop">Crop *</label>
            <select id="crop" className="kh-select" value={form.cropId} onChange={set('cropId')}>
              <option value="">Choose an active crop</option>
              {crops.map((crop) => <option key={crop._id} value={crop._id}>{crop.name} ({crop.category})</option>)}
            </select>
            {errors.cropId && <div className="field-error">{errors.cropId}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="district">District *</label>
            <select id="district" className="kh-select" value={form.district} onChange={set('district')}>
              <option value="">Choose district</option>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.district && <div className="field-error">{errors.district}</div>}
          </div>
        </div>

        <div>
          <label className="kh-label" htmlFor="title">Batch title *</label>
          <input id="title" className="kh-input" value={form.title} onChange={set('title')} placeholder="e.g. Rajshahi Himsagar Mango, early harvest" />
          {errors.title && <div className="field-error">{errors.title}</div>}
        </div>

        <div>
          <label className="kh-label" htmlFor="keywords">Keywords for the AI description writer</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input id="keywords" className="kh-input" style={{ flex: 1, minWidth: 220 }} value={form.keywords} onChange={set('keywords')} placeholder="bagged fruit, no carbide, family orchard…" />
            <button type="button" className="btn-kh-outline" onClick={() => runAi('describe')} disabled={aiLoading === 'describe'}>
              <Wand2 size={17} /> {aiLoading === 'describe' ? 'Writing…' : 'Write description with AI'}
            </button>
          </div>
        </div>

        <div>
          <label className="kh-label" htmlFor="description">Description</label>
          <textarea id="description" className="kh-textarea" rows={4} value={form.description} onChange={set('description')} placeholder="Details about the farm, quality and packing…" />
        </div>

        <div className="form-grid">
          <div>
            <label className="kh-label" htmlFor="image">Image URL</label>
            <input id="image" className="kh-input" value={form.image} onChange={set('image')} placeholder="Leave empty to use the crop image" />
          </div>
          <div>
            <label className="kh-label" htmlFor="harvestDate">Harvest date *</label>
            <input id="harvestDate" type="date" className="kh-input" value={form.harvestDate} onChange={set('harvestDate')} />
            {errors.harvestDate && <div className="field-error">{errors.harvestDate}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="totalKg">Total kg *</label>
            <input id="totalKg" type="number" min="1" className="kh-input" value={form.totalKg} onChange={set('totalKg')} placeholder="2000" />
            {errors.totalKg && <div className="field-error">{errors.totalKg}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="pricePerKg">Price per kg (BDT) *</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <input id="pricePerKg" type="number" min="1" className="kh-input" value={form.pricePerKg} onChange={set('pricePerKg')} placeholder="120" />
              <button type="button" className="btn-kh-outline btn-sm" onClick={() => runAi('price')} disabled={aiLoading === 'price'} title="AI price suggestion">
                <Sparkles size={16} /> {aiLoading === 'price' ? 'Thinking…' : 'AI price'}
              </button>
            </div>
            {errors.pricePerKg && <div className="field-error">{errors.pricePerKg}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="minOrderKg">Minimum order (kg) *</label>
            <input id="minOrderKg" type="number" min="1" className="kh-input" value={form.minOrderKg} onChange={set('minOrderKg')} />
            {errors.minOrderKg && <div className="field-error">{errors.minOrderKg}</div>}
          </div>
          <div>
            <label className="kh-label" htmlFor="deliveryCharge">Delivery charge (BDT) *</label>
            <input id="deliveryCharge" type="number" min="0" className="kh-input" value={form.deliveryCharge} onChange={set('deliveryCharge')} />
            {errors.deliveryCharge && <div className="field-error">{errors.deliveryCharge}</div>}
          </div>
        </div>

        {priceSuggestion && (
          <div style={{ background: 'var(--kh-green-100)', borderRadius: 14, padding: 18, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            <b style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}><Sparkles size={17} /> AI price suggestion</b>
            {priceSuggestion}
          </div>
        )}

        {(form.image || selectedCrop?.image) && (
          <SafeImage src={form.image || selectedCrop.image} alt="Batch preview" style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 16 }} />
        )}

        <div className="form-grid">
          <div>
            <label className="kh-label">Operator</label>
            <input className="kh-input" value={user ? `${user.name} (${user.email})` : ''} readOnly />
          </div>
          <div>
            <label className="kh-label">Farm / group</label>
            <input className="kh-input" value={user?.farmName || ''} readOnly />
          </div>
        </div>

        <button type="submit" className="btn-kh" disabled={loading}>
          <PlusCircle size={18} /> {loading ? 'Creating batch…' : 'Create Batch'}
        </button>
      </form>
    </>
  );
}
