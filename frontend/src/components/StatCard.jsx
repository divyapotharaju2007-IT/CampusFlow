function StatCard({ title, value, icon: Icon, color, change }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon" style={{ color }}>
          <Icon size={22} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{change}</p>
    </div>
  );
}

export default StatCard;