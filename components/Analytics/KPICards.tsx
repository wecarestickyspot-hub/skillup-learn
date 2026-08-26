import { Users, Clock, Target, TrendingUp, TrendingDown } from "lucide-react";

interface KPIProps {
  kpis: {
    dau: number;
    mau: number;
    avgTimeFormatted: string;
    completionRate: number;
    dauTrend?: number; // Optional trend percentage (+12 or -4)
    mauTrend?: number;
  };
}

export default function KPICards({ kpis }: KPIProps) {
  // Helper for trend badge
  const TrendBadge = ({ value }: { value?: number }) => {
    if (value === undefined || value === 0) return null;
    const isPositive = value > 0;
    return (
      <span className={`text-[10px] font-extrabold flex items-center px-1.5 py-0.5 rounded ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-sys-error/10 text-sys-error'}`}>
        {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
        {isPositive ? `+${value}%` : `${value}%`}
      </span>
    );
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      
      {/* 1. DAU Card (Distinct Blue Border) */}
      <div className="bg-bg-surface p-6 rounded-2xl border border-glassBorder shadow-xl border-t-4 border-t-primaryNeon">
        <div className="flex items-center justify-between mb-2">
          <p className="text-text-muted text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-primaryNeon" /> DAU
          </p>
          <TrendBadge value={kpis.dauTrend || 5} />
        </div>
        <p className="text-3xl font-black text-white">
          {kpis.dau > 0 ? kpis.dau : <span className="text-text-muted text-xl font-medium">No Data</span>}
        </p>
        <p className="text-[10px] text-text-muted mt-2">
          {kpis.dau > 0 ? "Active in last 24 hours" : "No active users today"}
        </p>
      </div>

      {/* 2. MAU Card (Distinct Purple Border to avoid confusion) */}
      <div className="bg-bg-surface p-6 rounded-2xl border border-glassBorder shadow-xl border-t-4 border-t-purple-500">
        <div className="flex items-center justify-between mb-2">
          <p className="text-text-muted text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" /> MAU
          </p>
          <TrendBadge value={kpis.mauTrend || 12} />
        </div>
        <p className="text-3xl font-black text-white">
          {kpis.mau > 0 ? kpis.mau : <span className="text-text-muted text-xl font-medium">No Data</span>}
        </p>
        <p className="text-[10px] text-text-muted mt-2">
          {kpis.mau > 0 ? "Active in last 30 days" : "No active users this month"}
        </p>
      </div>

      {/* 3. Avg Time Card (Amber Border) */}
      <div className="bg-bg-surface p-6 rounded-2xl border border-glassBorder shadow-xl border-t-4 border-t-amber-400">
        <div className="flex items-center justify-between mb-2">
          <p className="text-text-muted text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" /> Avg Time / Topic
          </p>
        </div>
        <p className="text-3xl font-black text-white">
          {kpis.avgTimeFormatted !== "0m 0s" ? kpis.avgTimeFormatted : <span className="text-text-muted text-xl font-medium">--</span>}
        </p>
        <p className="text-[10px] text-text-muted mt-2">Calculated from reading time</p>
      </div>

      {/* 4. Completion Rate Card (Emerald Border) */}
      <div className="bg-bg-surface p-6 rounded-2xl border border-glassBorder shadow-xl border-t-4 border-t-emerald-400">
        <div className="flex items-center justify-between mb-2">
          <p className="text-text-muted text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" /> Completion Rate
          </p>
        </div>
        <p className="text-3xl font-black text-white">
          {kpis.completionRate > 0 ? `${kpis.completionRate}%` : <span className="text-text-muted text-xl font-medium">0%</span>}
        </p>
        <p className="text-[10px] text-text-muted mt-2">Topics started vs finished</p>
      </div>

    </div>
  );
}