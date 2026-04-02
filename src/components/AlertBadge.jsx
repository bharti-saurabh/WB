export function SeverityBadge({ severity }) {
  const map = {
    critical: "bg-red-500/20 text-red-400 border border-red-500/40",
    warning: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40",
    info: "bg-blue-500/20 text-blue-400 border border-blue-500/40",
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${map[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const map = {
    "Inventory Mapping": "bg-purple-500/20 text-purple-300 border border-purple-500/30",
    "Audience Targeting": "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30",
    "Ad Delivery": "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
    "Order Placement": "bg-orange-500/20 text-orange-300 border border-orange-500/30",
    "Creative / Format": "bg-pink-500/20 text-pink-300 border border-pink-500/30",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[category] || "bg-slate-700 text-slate-300"}`}>
      {category}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    open: "bg-red-500/20 text-red-400",
    investigating: "bg-yellow-500/20 text-yellow-400",
    resolved: "bg-green-500/20 text-green-400",
  };
  const labels = { open: "Open", investigating: "Investigating", resolved: "Resolved" };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status]}`}>
      {labels[status]}
    </span>
  );
}
