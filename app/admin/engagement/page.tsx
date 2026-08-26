"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Zap, Trophy, Bell, Settings, Medal, RefreshCw, Save, Send, ShieldAlert, Star, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function EngagementControlPanel() {
  const [activeTab, setActiveTab] = useState<"rules" | "leaderboard" | "push">("rules");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Global Messages
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Gamification State (Removed dead 'perfectQuizBonus' state)
  const [xpRules, setXpRules] = useState({
    quizComplete: 20,
    topicRead: 10,
    dailyLogin: 5,
  });

  const [streakRewards, setStreakRewards] = useState({
    day3: "Bronze Scholar Badge",
    day7: "Silver Consistency Badge + 100 XP",
    day30: "Gold Master Badge + 500 XP",
  });

  // Push Notification State
  const [pushData, setPushData] = useState({ title: "", message: "", target: "ALL_USERS" });

  // 1. FETCH CANONICAL DATA
  const fetchRules = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/gamification");
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to load gamification settings");

      setXpRules({
        quizComplete: Number(data.XP_QUIZ) || 20,
        topicRead: Number(data.XP_READ) || 10,
        dailyLogin: Number(data.XP_LOGIN) || 5,
      });
      setStreakRewards({
        day3: data.STREAK_3 || "Bronze Scholar Badge",
        day7: data.STREAK_7 || "Silver Consistency Badge + 100 XP",
        day30: data.STREAK_30 || "Gold Master Badge + 500 XP",
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to load rules.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  // 2. SAVE RULES TO DATABASE
  const handleSaveRules = async () => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const payload = {
        XP_QUIZ: xpRules.quizComplete,
        XP_READ: xpRules.topicRead,
        XP_LOGIN: xpRules.dailyLogin,
        STREAK_3: streakRewards.day3,
        STREAK_7: streakRewards.day7,
        STREAK_30: streakRewards.day30,
      };

      const res = await fetch("/api/admin/gamification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update rules.");

      setSuccessMessage("Gamification rules updated successfully!");
      await fetchRules(); // Refetch to ensure UI matches canonical backend data
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  };

  // 3. SEND ACTUAL PUSH NOTIFICATION
  const handleSendPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pushData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to schedule push notification.");

      setSuccessMessage(`Push Notification Scheduled: "${pushData.title}"`);
      setPushData({ title: "", message: "", target: "ALL_USERS" });
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Failed to send push notification.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#131A29]/80 border border-white/10 p-6 rounded-3xl backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                Engagement Engine <Zap className="w-7 h-7 text-amber-500" />
              </h1>
              <p className="text-sm text-gray-400 mt-1">Control XP rules, badges, streaks, and platform retention.</p>
            </div>
          </div>
        </div>

        {/* ALERTS (Replaced browser window.alert) */}
        {errorMessage && (
          <div role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{errorMessage}</p>
          </div>
        )}
        {successMessage && (
          <div role="status" className="p-4 rounded-xl bg-[#3FBF7F]/10 border border-[#3FBF7F]/20 text-[#3FBF7F] flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
        )}

        {/* TAB NAVIGATION */}
        <div className="flex bg-[#131A29] p-1.5 rounded-2xl border border-white/10 w-full md:w-max shadow-lg">
          <button onClick={() => setActiveTab("rules")} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === "rules" ? "bg-amber-500/10 text-amber-500 shadow-sm" : "text-gray-500 hover:text-gray-300"}`}>
            <Settings className="w-4 h-4" /> Gamification Rules
          </button>
          <button onClick={() => setActiveTab("leaderboard")} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === "leaderboard" ? "bg-emerald-500/10 text-emerald-500 shadow-sm" : "text-gray-500 hover:text-gray-300"}`}>
            <Trophy className="w-4 h-4" /> Leaderboard Ops
          </button>
          <button onClick={() => setActiveTab("push")} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === "push" ? "bg-purple-500/10 text-purple-400 shadow-sm" : "text-gray-500 hover:text-gray-300"}`}>
            <Bell className="w-4 h-4" /> Push Scheduler
          </button>
        </div>

        {/* SPINNER WHILE LOADING */}
        {isLoading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          </div>
        ) : (
          <>
            {/* TAB 1: GAMIFICATION RULES */}
            {activeTab === "rules" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#131A29] p-8 rounded-3xl border border-white/10 shadow-2xl">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500" /> Base XP Modifiers
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="xp-quiz" className="flex justify-between text-sm font-bold text-gray-400 mb-2 uppercase">Quiz Completion XP</label>
                      <input id="xp-quiz" type="number" min={0} max={10000} step={1} value={xpRules.quizComplete} onChange={e => setXpRules(prev => ({...prev, quizComplete: Number(e.target.value)}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-lg font-mono text-white focus:border-amber-500 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="xp-read" className="flex justify-between text-sm font-bold text-gray-400 mb-2 uppercase">Topic Read XP</label>
                      <input id="xp-read" type="number" min={0} max={10000} step={1} value={xpRules.topicRead} onChange={e => setXpRules(prev => ({...prev, topicRead: Number(e.target.value)}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-lg font-mono text-white focus:border-amber-500 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="xp-login" className="flex justify-between text-sm font-bold text-gray-400 mb-2 uppercase">Daily Login Bonus XP</label>
                      <input id="xp-login" type="number" min={0} max={10000} step={1} value={xpRules.dailyLogin} onChange={e => setXpRules(prev => ({...prev, dailyLogin: Number(e.target.value)}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-lg font-mono text-white focus:border-amber-500 outline-none" />
                    </div>
                    <button type="button" onClick={handleSaveRules} disabled={isSaving} className="w-full bg-amber-500 text-[#0B0F17] font-black py-4 rounded-xl hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all flex justify-center items-center gap-2 mt-4 disabled:opacity-50">
                      {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                      {isSaving ? "Saving Config..." : "Deploy New Rules"}
                    </button>
                  </div>
                </div>

                <div className="bg-[#131A29] p-8 rounded-3xl border border-white/10 shadow-2xl">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Medal className="w-5 h-5 text-amber-500" /> Streak Milestones
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="streak-3" className="text-sm font-bold text-gray-400 mb-2 uppercase block">3-Day Streak Reward</label>
                      <input id="streak-3" type="text" maxLength={200} value={streakRewards.day3} onChange={e => setStreakRewards(prev => ({...prev, day3: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-amber-500 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="streak-7" className="text-sm font-bold text-gray-400 mb-2 uppercase block">7-Day Streak Reward</label>
                      <input id="streak-7" type="text" maxLength={200} value={streakRewards.day7} onChange={e => setStreakRewards(prev => ({...prev, day7: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-amber-500 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="streak-30" className="text-sm font-bold text-gray-400 mb-2 uppercase block">30-Day Streak Reward</label>
                      <input id="streak-30" type="text" maxLength={200} value={streakRewards.day30} onChange={e => setStreakRewards(prev => ({...prev, day30: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-amber-500 outline-none" />
                    </div>
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                      <p className="text-xs text-emerald-400 leading-relaxed font-semibold">
                        Note: Structured streak engine implementation is planned for future database iterations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LEADERBOARD OPS */}
            {activeTab === "leaderboard" && (
              <div className="bg-[#131A29] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0B0F17]/50">
                  <h2 className="text-lg font-bold flex items-center gap-2"><Trophy className="w-5 h-5 text-emerald-500"/> Leaderboard Management</h2>
                  <button 
                    type="button"
                    disabled
                    title="Feature pending schema update for User XP tracking"
                    className="text-xs font-bold bg-gray-500/10 text-gray-500 border border-gray-500/20 px-4 py-2 rounded-lg cursor-not-allowed flex items-center gap-2"
                  >
                    <ShieldAlert className="w-4 h-4" /> Reset Global Leaderboard
                  </button>
                </div>
                <div className="p-8 text-center border-dashed border-2 border-white/5 mx-8 my-8 rounded-2xl">
                  <RefreshCw className="w-10 h-10 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 font-medium">Leaderboard data requires XP schema integration.</p>
                  <p className="text-xs text-gray-500 mt-2">The XP aggregation engine will be deployed in a future database schema update.</p>
                </div>
              </div>
            )}

            {/* TAB 3: PUSH SCHEDULER */}
            {activeTab === "push" && (
              <div className="bg-[#131A29] p-8 rounded-3xl border border-white/10 shadow-2xl max-w-2xl mx-auto">
                  <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-purple-400" /> Dispatch Notification
                  </h2>
                  <p className="text-sm text-gray-400 mb-8">Send custom alerts to bring users back to the platform.</p>

                  <form onSubmit={handleSendPush} className="space-y-5">
                    <div>
                      <label htmlFor="push-target" className="text-xs font-bold text-gray-400 mb-2 uppercase block">Target Audience</label>
                      <select id="push-target" value={pushData.target} onChange={e => setPushData(prev => ({...prev, target: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-purple-500 outline-none">
                        <option value="ALL_USERS">All Users</option>
                        <option value="INACTIVE_3DAYS">Inactive for 3+ Days (Risk of Churn)</option>
                        <option value="STREAK_AT_RISK">Users with Streak at Risk</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="push-title" className="text-xs font-bold text-gray-400 mb-2 uppercase block">Notification Title</label>
                      <input id="push-title" required maxLength={100} type="text" placeholder="e.g. Don't lose your 5-day streak! 🔥" value={pushData.title} onChange={e => setPushData(prev => ({...prev, title: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-purple-500 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="push-message" className="text-xs font-bold text-gray-400 mb-2 uppercase block">Message Body</label>
                      <textarea id="push-message" required maxLength={500} rows={3} placeholder="Jump back in and complete a quiz to keep your streak alive..." value={pushData.message} onChange={e => setPushData(prev => ({...prev, message: e.target.value}))} className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:border-purple-500 outline-none resize-none" />
                    </div>
                    
                    <button type="submit" disabled={isSaving} className="w-full bg-purple-500 text-white font-black py-4 rounded-xl hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all flex justify-center items-center gap-2 mt-4 disabled:opacity-50">
                      {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} 
                      {isSaving ? "Dispatching..." : "Send Push Notification Now"}
                    </button>
                  </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}