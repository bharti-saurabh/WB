import {
  X, AlertTriangle, CheckCircle, Clock, Wrench, TrendingDown,
  GitBranch, Layers, DollarSign, ChevronDown, ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { SeverityBadge, CategoryBadge, StatusBadge } from "./AlertBadge";

function fmtCurrency(v) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
}

function fmtTime(ts) {
  return new Date(ts).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const PRIORITY_STYLE = {
  "Immediate": "border-red-500/60 bg-red-950/30 text-red-300",
  "Immediate (Done)": "border-green-500/60 bg-green-950/30 text-green-300",
  "Resolved": "border-green-500/60 bg-green-950/30 text-green-300",
  "Short-term": "border-yellow-500/60 bg-yellow-950/30 text-yellow-300",
  "Long-term": "border-blue-500/60 bg-blue-950/30 text-blue-300",
};

const STEP_STYLE = {
  info: "bg-blue-500",
  warning: "bg-yellow-500",
  error: "bg-red-500",
};

export default function RootCausePanel({ alert, onClose }) {
  const [timelineOpen, setTimelineOpen] = useState(true);
  const [dimsOpen, setDimsOpen] = useState(true);
  const [fixesOpen, setFixesOpen] = useState(true);

  if (!alert) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3 p-8">
        <GitBranch size={40} strokeWidth={1.5} />
        <p className="text-sm text-center">Select an alert from the feed to view its root cause analysis.</p>
      </div>
    );
  }

  const { rootCause } = alert;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-700/60 bg-slate-800/60">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono text-slate-500">{alert.id}</span>
              <SeverityBadge severity={alert.severity} />
              <CategoryBadge category={alert.category} />
              <StatusBadge status={alert.status} />
            </div>
            <h2 className="text-base font-semibold text-white leading-tight">{alert.title}</h2>
            <p className="text-xs text-slate-400 mt-1">{alert.platform}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors shrink-0"
          >
            <X size={16} className="text-slate-400" />
          </button>
        </div>

        {/* Impact Row */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-slate-900/60 rounded-lg p-3 flex items-center gap-2">
            <DollarSign size={14} className="text-red-400" />
            <div>
              <p className="text-xs text-slate-500">Revenue at Risk</p>
              <p className="text-sm font-bold text-red-400">{fmtCurrency(alert.revenueAtRisk)}</p>
            </div>
          </div>
          <div className="bg-slate-900/60 rounded-lg p-3 flex items-center gap-2">
            <TrendingDown size={14} className="text-orange-400" />
            <div>
              <p className="text-xs text-slate-500">Affected Orders</p>
              <p className="text-sm font-bold text-orange-400">{alert.affectedOrders}</p>
            </div>
          </div>
        </div>

        {/* Summary */}
        <p className="text-xs text-slate-400 mt-3 leading-relaxed">{alert.summary}</p>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">

        {/* Root Cause Headline */}
        <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">Root Cause</p>
              <p className="text-sm font-medium text-red-200">{rootCause.headline}</p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{rootCause.description}</p>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <section>
          <button
            className="flex items-center justify-between w-full text-left mb-3"
            onClick={() => setTimelineOpen((v) => !v)}
          >
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-200">Event Timeline</span>
            </div>
            {timelineOpen ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
          </button>

          {timelineOpen && (
            <div className="relative pl-4">
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-slate-700" />
              {rootCause.steps.map((step, i) => (
                <div key={i} className="relative flex gap-3 mb-4 last:mb-0">
                  <div className={`w-3 h-3 rounded-full shrink-0 mt-1 ${STEP_STYLE[step.type]}`} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 mb-0.5">{fmtTime(step.time)}</p>
                    <p className="text-xs text-slate-200 leading-snug">{step.event}</p>
                    <span className="text-xs text-slate-500 font-mono">{step.system}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Affected Dimensions */}
        <section>
          <button
            className="flex items-center justify-between w-full text-left mb-3"
            onClick={() => setDimsOpen((v) => !v)}
          >
            <div className="flex items-center gap-2">
              <Layers size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-200">Affected Dimensions</span>
            </div>
            {dimsOpen ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
          </button>

          {dimsOpen && (
            <div className="bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700/50">
              {rootCause.affectedDimensions.map((dim, i) => (
                <div
                  key={i}
                  className={`flex items-start justify-between px-4 py-2.5 gap-4 ${
                    i < rootCause.affectedDimensions.length - 1 ? "border-b border-slate-700/40" : ""
                  }`}
                >
                  <span className="text-xs text-slate-500 shrink-0">{dim.label}</span>
                  <span className="text-xs text-slate-200 text-right font-medium">{dim.value}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Remediation Fixes */}
        <section>
          <button
            className="flex items-center justify-between w-full text-left mb-3"
            onClick={() => setFixesOpen((v) => !v)}
          >
            <div className="flex items-center gap-2">
              <Wrench size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-200">Remediation Steps</span>
            </div>
            {fixesOpen ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
          </button>

          {fixesOpen && (
            <div className="space-y-3">
              {rootCause.fixes.map((fix, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-4 ${PRIORITY_STYLE[fix.priority] || "border-slate-700 bg-slate-800/50 text-slate-300"}`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    {fix.priority === "Resolved" || fix.priority === "Immediate (Done)" ? (
                      <CheckCircle size={12} />
                    ) : (
                      <Wrench size={12} />
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider">{fix.priority}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{fix.action}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
