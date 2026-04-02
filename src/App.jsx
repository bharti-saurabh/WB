import { useState } from "react";
import {
  AlertTriangle, XCircle, Info, Activity, DollarSign, BarChart3,
  Clock, ShieldAlert, Tv, Bell,
} from "lucide-react";
import { KPI_SUMMARY, ALERTS } from "./data/mockData";
import KpiCard from "./components/KpiCard";
import AlertFeed from "./components/AlertFeed";
import RootCausePanel from "./components/RootCausePanel";

function fmtCurrency(v) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD",
    notation: "compact", maximumFractionDigits: 1,
  }).format(v);
}

function CategoryBar() {
  const cats = [
    { label: "Inventory", count: ALERTS.filter(a => a.category === "Inventory Mapping").length, color: "bg-purple-500" },
    { label: "Targeting", count: ALERTS.filter(a => a.category === "Audience Targeting").length, color: "bg-cyan-500" },
    { label: "Delivery", count: ALERTS.filter(a => a.category === "Ad Delivery").length, color: "bg-emerald-500" },
    { label: "Order", count: ALERTS.filter(a => a.category === "Order Placement").length, color: "bg-orange-500" },
    { label: "Creative", count: ALERTS.filter(a => a.category === "Creative / Format").length, color: "bg-pink-500" },
  ];
  const total = cats.reduce((s, c) => s + c.count, 0);
  return (
    <div className="space-y-2">
      {cats.map((cat) => (
        <div key={cat.label} className="flex items-center gap-3">
          <span className="text-xs text-slate-500 w-16 shrink-0">{cat.label}</span>
          <div className="flex-1 bg-slate-800 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full ${cat.color}`}
              style={{ width: `${(cat.count / total) * 100}%` }}
            />
          </div>
          <span className="text-xs text-slate-400 w-4 text-right">{cat.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);

  function handleSelect(alert) {
    setSelectedAlert(alert);
    setPanelOpen(true);
  }

  function handleClose() {
    setPanelOpen(false);
    setTimeout(() => setSelectedAlert(null), 200);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* Top Nav */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Tv size={20} className="text-blue-400" />
            <span className="font-bold text-white tracking-tight">WBD Ad Ops</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="text-sm text-slate-400">Inventory &amp; Delivery Intelligence</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live
          </div>
          <div className="relative">
            <Bell size={16} className="text-slate-400" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
              {KPI_SUMMARY.critical}
            </span>
          </div>
        </div>
      </header>

      <div className="flex flex-col flex-1 overflow-hidden">
        {/* KPI Strip */}
        <div className="px-6 pt-5 pb-4 shrink-0">
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
            <KpiCard label="Total Alerts" value={KPI_SUMMARY.totalAlerts} color="blue" icon={ShieldAlert} />
            <KpiCard
              label="Critical"
              value={KPI_SUMMARY.critical}
              color="red"
              icon={XCircle}
              sub="Immediate action required"
            />
            <KpiCard
              label="Warnings"
              value={KPI_SUMMARY.warning}
              color="orange"
              icon={AlertTriangle}
              sub="Monitor & mitigate"
            />
            <KpiCard
              label="Info"
              value={KPI_SUMMARY.info}
              color="blue"
              icon={Info}
              sub="Low urgency"
            />
            <KpiCard
              label="Revenue at Risk"
              value={fmtCurrency(KPI_SUMMARY.revenueAtRisk)}
              color="red"
              icon={DollarSign}
              sub="Across all open alerts"
            />
            <KpiCard
              label="Fallout Rate"
              value={`${KPI_SUMMARY.falloutRate}%`}
              color="orange"
              icon={BarChart3}
              sub="of all ad orders"
            />
            <KpiCard
              label="Avg Resolution"
              value={`${KPI_SUMMARY.avgResolutionMin}m`}
              color="yellow"
              icon={Clock}
              sub="Mean time to resolve"
            />
          </div>

          {/* Category Breakdown */}
          <div className="mt-4 bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Activity size={13} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Alert Breakdown by Category
              </span>
            </div>
            <CategoryBar />
          </div>
        </div>

        {/* Main Panel: Alert Feed + RCA */}
        <div className="flex flex-1 overflow-hidden px-6 pb-6 gap-4">
          {/* Left: Alert Feed */}
          <div className="w-full md:w-[420px] xl:w-[480px] shrink-0 bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-700/60 flex items-center gap-2">
              <AlertTriangle size={14} className="text-yellow-400" />
              <span className="text-sm font-semibold text-slate-200">Active Alerts</span>
              <span className="ml-auto text-xs text-slate-500">Sorted by severity</span>
            </div>
            <AlertFeed onSelect={handleSelect} selectedId={selectedAlert?.id} />
          </div>

          {/* Right: Root Cause Analysis */}
          <div
            className={`flex-1 bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden flex flex-col transition-all duration-200 ${
              panelOpen ? "opacity-100" : "opacity-60"
            }`}
          >
            <div className="px-4 py-3 border-b border-slate-700/60 flex items-center gap-2">
              <ShieldAlert size={14} className="text-blue-400" />
              <span className="text-sm font-semibold text-slate-200">Root Cause Analysis</span>
              {selectedAlert && (
                <span className="ml-auto text-xs font-mono text-slate-500">{selectedAlert.id}</span>
              )}
            </div>
            <RootCausePanel alert={panelOpen ? selectedAlert : null} onClose={handleClose} />
          </div>
        </div>
      </div>
    </div>
  );
}
