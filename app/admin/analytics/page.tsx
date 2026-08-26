import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth"; // ✅ FIX 1 & 2: Centralized Auth
import { getDashboardMetrics } from "@/lib/analytics";
import AnalyticsHeader from "@/components/Analytics/AnalyticsHeader";
import KPICards from "@/components/Analytics/KPICards";
import LearningFunnel from "@/components/Analytics/LearningFunnel";
import QuizHeatmap from "@/components/Analytics/QuizHeatmap";
import { AlertTriangle } from "lucide-react";

export default async function AnalyticsDashboard() {
  // ✅ FIX 1, 2, 3: Strict Authorization Check replacing manual session & role checks
  const session = await requireSuperAdmin();
  if (!session) {
    redirect("/unauthorized"); // Semantic routing
  }

  try {
    // Fetch Cached Data from Library
    const { kpis, funnel, problemQuestions, worstQuestion, hasData } = await getDashboardMetrics();

    // Render Modular UI
    return (
      <div className="min-h-screen bg-bg-main text-white p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-8">
          <AnalyticsHeader />
          <KPICards kpis={kpis} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <LearningFunnel funnel={funnel} />
            <QuizHeatmap 
              problemQuestions={problemQuestions} 
              worstQuestion={worstQuestion} 
              hasData={hasData} 
            />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    // ✅ FIX 7 & 8: Better User-Facing Error UI (while keeping server logs for devs)
    console.error("Dashboard Analytics Error:", error);
    return (
      <div className="min-h-screen bg-bg-main text-white flex items-center justify-center p-10">
        <div className="bg-sys-error/10 border border-sys-error/20 p-6 rounded-xl max-w-md text-center">
          <AlertTriangle className="w-10 h-10 text-sys-error mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Unable to load analytics</h2>
          <p className="text-text-muted text-sm mb-4">We couldn't load the analytics data right now. Please try again.</p>
        </div>
      </div>
    );
  }
}