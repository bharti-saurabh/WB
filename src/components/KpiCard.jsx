export default function KpiCard({ label, value, sub, color = "blue", icon: Icon }) {
  const colors = {
    red: "border-red-500 bg-red-950/40",
    orange: "border-orange-400 bg-orange-950/40",
    yellow: "border-yellow-400 bg-yellow-950/30",
    blue: "border-blue-500 bg-blue-950/40",
    green: "border-green-500 bg-green-950/30",
  };
  const textColors = {
    red: "text-red-400",
    orange: "text-orange-400",
    yellow: "text-yellow-400",
    blue: "text-blue-400",
    green: "text-green-400",
  };

  return (
    <div className={`rounded-xl border-l-4 p-4 ${colors[color]} backdrop-blur-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{label}</p>
          <p className={`text-2xl font-bold ${textColors[color]}`}>{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg bg-slate-800`}>
            <Icon size={18} className={textColors[color]} />
          </div>
        )}
      </div>
    </div>
  );
}
