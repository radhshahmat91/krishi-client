export default function DashboardLoading() {
  return (
    <div>
      <div className="skeleton" style={{ height: 36, width: 280, marginBottom: 26 }} />
      <div className="grid-stats">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 104 }} />)}
      </div>
      <div className="skeleton" style={{ height: 320, marginTop: 26 }} />
    </div>
  );
}
