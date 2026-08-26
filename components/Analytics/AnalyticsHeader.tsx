import Link from "next/link";
import { ArrowLeft, Activity, Download, Filter } from "lucide-react";

export default function AnalyticsHeader() {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-bg-surface/80 border border-glassBorder p-6 rounded-3xl backdrop-blur-md shadow-2xl">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
          <ArrowLeft className="w-5 h-5 text-text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
            Telemetry & Analytics <Activity className="w-7 h-7 text-primaryNeon" />
          </h1>
          <p className="text-sm text-text-muted mt-1">Real-time student engagement metrics.</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 flex-wrap">
        {/* Export endpoint will also need the same SUPER_ADMIN auth check inside its route.ts */}
        <a href="/api/admin/export-report" download className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-sm font-extrabold hover:bg-emerald-500/20 transition-all shadow-lg">
          <Download className="w-4 h-4" /> Export Report
        </a>
      </div>
    </div>
  );
}