import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  Users, 
  ShieldCheck, 
  Trophy, 
  Activity, 
  Mail, 
  Calendar, 
  BookOpen, 
  Image as ImageIcon, 
  ArrowUpRight, 
  ArrowRight, 
  Zap, 
  Flag,
  FileText // ✅ Added FileText for Blog Icon
} from "lucide-react";

// ✅ FIX 2 & 3: Singleton Prisma aur proper Super Admin Helper import
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

// ✅ FIX 12: Role Constants for cleaner comparisons
export const USER_ROLES = {
  STUDENT: "STUDENT",
  EDITOR: "EDITOR",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export default async function AdminDashboard() {
  // ✅ FIX 1: Absolute Security - Replaced raw session check
  const session = await requireSuperAdmin();

  if (!session) {
    redirect("/login");
  }

  // ✅ FIX 6: Executing all database queries simultaneously using Promise.all
  // ✅ FIX 4: Only fetching the required top 5 recent users, not the entire table
  const [
    totalUsers,
    totalQuizAttempts,
    totalBookmarks,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.quizScore.count(),
    prisma.bookmark.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true, // ✅ FIX 10: Safe selection, no password/sensitive fields
      }
    })
  ]);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* TOP HEADER & ACTIONS */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-[#131A29]/80 border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-md">

          <div className="flex items-center gap-5">
            <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 shadow-[0_0_20px_rgba(63,191,127,0.15)] text-emerald-400">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">Admin Control Center</h1>
              <p className="text-gray-400 text-sm mt-1">Welcome back, Super Admin. Platform telemetry & user overview.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap">
            {/* Engagement Engine Button */}
            <Link
              href="/admin/engagement"
              className="flex items-center justify-center gap-2 bg-amber-500/10 text-amber-500 border border-amber-500/20 px-4 py-3 rounded-xl font-extrabold hover:bg-amber-500/20 transition-all text-sm"
            >
              <Zap className="w-4 h-4" /> Engagement Engine
            </Link>
            
            {/* Feature Flags Button */}
            <Link
              href="/admin/feature-flags"
              className="flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-3 rounded-xl font-extrabold hover:bg-emerald-500/20 transition-all text-sm"
            >
              <Flag className="w-4 h-4" /> Feature Flags
            </Link>

            {/* Analytics Button */}
            <Link
              href="/admin/analytics"
              className="flex items-center justify-center gap-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 px-4 py-3 rounded-xl font-extrabold hover:bg-purple-500/20 transition-all text-sm"
            >
              <Activity className="w-4 h-4" /> Analytics
            </Link>

            {/* User Control Link */}
            <Link
              href="/admin/users"
              className="flex items-center justify-center gap-2 bg-[#4F9DDE] text-[#0B0F17] px-4 py-3 rounded-xl font-extrabold hover:shadow-[0_0_20px_rgba(79,157,222,0.4)] transition-all text-sm"
            >
              <Users className="w-4 h-4" /> User Control
            </Link>

            {/* Content Library */}
            <Link
              href="/admin/content"
              className="flex items-center justify-center gap-2 bg-[#E96D3F] text-[#0B0F17] px-4 py-3 rounded-xl font-extrabold hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all text-sm"
            >
              <BookOpen className="w-4 h-4" /> Content
            </Link>

            {/* ✅ NEW: Blog Management Button Added Here */}
            <Link
              href="/admin/blog"
              className="flex items-center justify-center gap-2 bg-[#B57BEE] text-[#0B0F17] px-4 py-3 rounded-xl font-extrabold hover:shadow-[0_0_20px_rgba(181,123,238,0.4)] transition-all text-sm"
            >
              <FileText className="w-4 h-4" /> Blog
            </Link>

            {/* Media Library */}
            <Link
              href="/admin/media"
              className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white p-3 rounded-xl font-bold hover:bg-white/10 transition-all"
            >
              <ImageIcon className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1: Students */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-[#E96D3F] rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-[#E96D3F]/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Total Students</h3>
              <div className="p-2.5 rounded-xl bg-[#E96D3F]/10 text-[#E96D3F] border border-[#E96D3F]/20">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{totalUsers}</p>
            {/* ✅ FIX 8: Corrected label to reflect total count accurately */}
            <div className="mt-4 text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" /> Total registered learners
            </div>
          </div>

          {/* Card 2: Quizzes */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-amber-500 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-amber-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              {/* ✅ FIX 7: Renamed to Quiz Attempts for data accuracy */}
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Quiz Attempts</h3>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{totalQuizAttempts}</p>
            <div className="mt-4 text-xs text-amber-400 flex items-center gap-1 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" /> Gamified engagement
            </div>
          </div>

          {/* Card 3: Bookmarks */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-emerald-500 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-emerald-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Learner Saves</h3>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{totalBookmarks}</p>
            {/* ✅ FIX 9: Replaced vague "high interest" with direct semantic label */}
            <div className="mt-4 text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" /> Total topics bookmarked
            </div>
          </div>

        </div>

        {/* USER MANAGEMENT TABLE */}
        <div className="bg-[#131A29] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10 bg-[#0B0F17]/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-white/5 text-[#4F9DDE] border border-white/5">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">Registered Users Directory</h2>
                {/* ✅ FIX 5: Accurately representing total users in the subtitle */}
                <p className="text-xs text-gray-400">Total {totalUsers} users on the platform</p>
              </div>
            </div>

            <Link
              href="/admin/users"
              className="text-sm font-bold text-[#4F9DDE] bg-[#4F9DDE]/10 hover:bg-[#4F9DDE]/20 border border-[#4F9DDE]/20 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              Manage Users <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0B0F17] border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-bold">User Details</th>
                  <th className="px-6 py-4 font-bold">Email Address</th>
                  <th className="px-6 py-4 font-bold">Role</th>
                  <th className="px-6 py-4 font-bold">Joined On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white group-hover:text-[#4F9DDE] transition-colors">
                        {user.name || "Unknown Student"}
                      </div>
                      <div className="text-xs text-gray-500 font-mono">ID: {user.id.slice(0, 10)}...</div>
                    </td>

                    <td className="px-6 py-4 text-gray-300 text-sm flex items-center gap-2 pt-6">
                      <Mail className="w-4 h-4 text-gray-500" />
                      {user.email}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide ${user.role === USER_ROLES.SUPER_ADMIN ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        user.role === USER_ROLES.EDITOR ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                          'bg-white/5 text-gray-400 border border-white/10'
                        }`}>
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-400 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {new Date(user.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ✅ FIX 5: Accurate remaining calculation using totalUsers */}
          {totalUsers > 5 && (
            <div className="bg-[#0B0F17]/30 border-t border-white/10 p-3 text-center">
              <Link href="/admin/users" className="text-xs font-bold text-gray-400 hover:text-[#4F9DDE] transition-colors">
                View all {totalUsers - 5} more users...
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}