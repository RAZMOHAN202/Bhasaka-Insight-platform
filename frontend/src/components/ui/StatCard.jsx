const StatCard = ({ label, value, sub, icon, trend }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink-secondary mb-1">{label}</p>
        <p className="text-2xl font-semibold text-ink tracking-tight">{value}</p>
        {sub && (
          <p className="text-xs text-ink-secondary mt-1">{sub}</p>
        )}
        {trend !== undefined && (
          <p className={`text-xs font-medium mt-1 ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last week
          </p>
        )}
      </div>
      {icon && (
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0"
          style={{ background: 'var(--grad)' }}
        >
          {icon}
        </div>
      )}
    </div>
  </div>
);

export default StatCard;
