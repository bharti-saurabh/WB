import { useState } from "react";
import { Search, Filter, ChevronRight, AlertTriangle, XCircle, Info } from "lucide-react";
import { ALERTS, CATEGORIES } from "../data/mockData";
import { SeverityBadge, CategoryBadge, StatusBadge } from "./AlertBadge";

const SEVERITY_ICON = {
  critical: <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />,
  warning: <AlertTriangle size={16} className="text-yellow-400 shrink-0 mt-0.5" />,
  info: <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />,
};

function fmt(ts) {
  return new Date(ts).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function fmtCurrency(v) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
}

export default function AlertFeed({ onSelect, selectedId }) {
  const [search, setSearch] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const filtered = ALERTS.filter((a) => {
    const matchSearch =
      search === "" ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase()) ||
      a.platform.toLowerCase().includes(search.toLowerCase());
    const matchSev = filterSeverity === "all" || a.severity === filterSeverity;
    const matchCat = filterCategory === "all" || a.category === filterCategory;
    return matchSearch && matchSev && matchCat;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search + Filters */}
      <div className="p-4 border-b border-slate-700/60 space-y-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alerts…"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Filter size={11} /> Severity:
          </div>
          {["all", "critical", "warning", "info"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSeverity(s)}
              className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                filterSeverity === s
                  ? "bg-slate-600 border-slate-400 text-white"
                  : "border-slate-700 text-slate-400 hover:border-slate-500"
              }`}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Filter size={11} /> Category:
          </div>
          {["all", ...Object.values(CATEGORIES)].map((c) => (
            <button
              key={c}
              onClick={() => setFilterCategory(c)}
              className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                filterCategory === c
                  ? "bg-slate-600 border-slate-400 text-white"
                  : "border-slate-700 text-slate-400 hover:border-slate-500"
              }`}
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="px-4 py-2 text-xs text-slate-500 border-b border-slate-700/40">
        {filtered.length} alert{filtered.length !== 1 ? "s" : ""}
      </div>

      {/* Alert List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No alerts match your filters.</div>
        ) : (
          filtered.map((alert) => (
            <button
              key={alert.id}
              onClick={() => onSelect(alert)}
              className={`w-full text-left p-4 border-b border-slate-700/40 hover:bg-slate-700/30 transition-colors group ${
                selectedId === alert.id ? "bg-slate-700/50 border-l-2 border-l-blue-500" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  {SEVERITY_ICON[alert.severity]}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono text-slate-500">{alert.id}</span>
                      <SeverityBadge severity={alert.severity} />
                      <StatusBadge status={alert.status} />
                    </div>
                    <p className="text-sm font-medium text-slate-200 leading-tight">{alert.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{alert.summary}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <CategoryBadge category={alert.category} />
                      <span className="text-xs text-slate-500">{alert.platform}</span>
                      <span className="text-xs text-red-400 font-medium">{fmtCurrency(alert.revenueAtRisk)} at risk</span>
                    </div>
                  </div>
                </div>
                <ChevronRight
                  size={14}
                  className="text-slate-600 group-hover:text-slate-400 shrink-0 mt-1 transition-colors"
                />
              </div>
              <p className="text-xs text-slate-600 mt-2 text-right">{fmt(alert.timestamp)}</p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
