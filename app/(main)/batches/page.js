'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { publicFetch } from '@/lib/api';
import { CATEGORIES, DISTRICTS } from '@/lib/constants';
import BatchCard from '@/components/BatchCard';
import { CardSkeletonGrid, EmptyState } from '@/components/ui';

function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const district = searchParams.get('district') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { setSearchInput(search); }, [search]);

  // Filters live in the URL so a reload keeps the same results (Challenge 1).
  const updateParams = useCallback((changes) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) params.delete(key);
      else params.set(key, String(value));
    });
    router.push(`/batches?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  useEffect(() => {
    setResult(null);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '9', sort });
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (district) params.set('district', district);
    publicFetch(`/api/batches?${params.toString()}`)
      .then(setResult)
      .catch((err) => { setResult({ batches: [], total: 0, totalPages: 1 }); setError(err.message); });
  }, [search, category, district, sort, page]);

  const batches = result?.batches || [];
  const totalPages = result?.totalPages || 1;

  return (
    <div className="kh-container" style={{ padding: '52px 0 76px' }}>
      <span className="kh-eyebrow">Pre-order before the harvest</span>
      <h1 className="kh-heading">Harvest Batches</h1>
      <p className="kh-subheading" style={{ marginBottom: 34 }}>
        Every batch below is an upcoming harvest from a verified farmer group.
        Reserve your kilograms now — we pick only what is sold.
      </p>

      {/* Search / filter / sort (server-side) */}
      <form
        className="kh-card"
        style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginBottom: 34, alignItems: 'end' }}
        onSubmit={(e) => { e.preventDefault(); updateParams({ search: searchInput.trim(), page: 1 }); }}
      >
        <div>
          <label className="kh-label" htmlFor="search">Search</label>
          <div style={{ position: 'relative' }}>
            <Search size={17} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--kh-muted)' }} />
            <input
              id="search" className="kh-input" style={{ paddingLeft: 40 }}
              placeholder="Mango, lychee, honey…"
              value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="kh-label" htmlFor="category">Category</label>
          <select id="category" className="kh-select" value={category} onChange={(e) => updateParams({ category: e.target.value, page: 1 })}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="kh-label" htmlFor="district">District</label>
          <select id="district" className="kh-select" value={district} onChange={(e) => updateParams({ district: e.target.value, page: 1 })}>
            <option value="">All districts</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="kh-label" htmlFor="sort">Sort by</label>
          <select id="sort" className="kh-select" value={sort} onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="harvest-asc">Harvest Date: Soonest</option>
          </select>
        </div>
        <button type="submit" className="btn-kh"><SlidersHorizontal size={17} /> Search</button>
      </form>

      {result === null ? (
        <CardSkeletonGrid count={9} />
      ) : batches.length === 0 ? (
        <EmptyState
          title="No harvests match your search"
          message={error || 'Try a different crop, category or district — new batches open every week.'}
          action={<button className="btn-kh" onClick={() => router.push('/batches')}>Clear all filters</button>}
        />
      ) : (
        <>
          <p style={{ color: 'var(--kh-muted)', fontWeight: 650, marginBottom: 20 }}>
            Showing {batches.length} of {result.total} open batch{result.total === 1 ? '' : 'es'} · Page {page} of {totalPages}
          </p>
          <div className="grid-cards">
            {batches.map((batch, i) => <BatchCard key={batch._id} batch={batch} index={i} />)}
          </div>

          {/* Server-side pagination (Challenge 3) */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 44, flexWrap: 'wrap' }}>
              <button className="btn-kh-outline btn-sm" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>
                <ChevronLeft size={16} /> Previous
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  className={page === i + 1 ? 'btn-kh btn-sm' : 'btn-kh-outline btn-sm'}
                  style={{ minWidth: 42 }}
                  onClick={() => updateParams({ page: i + 1 })}
                >
                  {i + 1}
                </button>
              ))}
              <button className="btn-kh-outline btn-sm" disabled={page >= totalPages} onClick={() => updateParams({ page: page + 1 })}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<div className="kh-container" style={{ padding: '52px 0' }}><CardSkeletonGrid count={9} /></div>}>
      <BatchesContent />
    </Suspense>
  );
}
