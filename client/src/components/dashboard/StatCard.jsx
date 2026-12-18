function StatCard({ title, value, type }) {
  return (
    <div className={`stat-card stat-card-${type}`}>
      <span className="stat-label">{title}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

export default StatCard;
