export default function Loading() {
  return (
    <div className="kh-container" style={{ padding: '72px 0', textAlign: 'center' }}>
      <div className="spinner" style={{ margin: '0 auto 18px', width: 44, height: 44, borderWidth: 5 }} />
      <p style={{ color: 'var(--kh-muted)', fontWeight: 700 }}>Harvesting your page…</p>
      <div className="grid-cards" style={{ marginTop: 36, textAlign: 'left' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="kh-card">
            <div className="skeleton" style={{ height: 190, borderRadius: 0 }} />
            <div style={{ padding: 18, display: 'grid', gap: 10 }}>
              <div className="skeleton" style={{ height: 20, width: '75%' }} />
              <div className="skeleton" style={{ height: 16, width: '50%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
