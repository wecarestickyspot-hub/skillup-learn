import { redirect } from "next/navigation";
import Link from "next/link";
import { Trophy, Zap, BookMarked, Flame, ChevronRight, User as UserIcon, Medal, ArrowUpRight, Activity, Target } from "lucide-react";
import Image from "next/image";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// Consistent Date Formatter
const formatDate = (date: Date) => {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default async function ProfilePage() {
  const session = await requireSession();
  
  if (!session?.user?.id) {
    redirect("/login");
  }
  
  const userId = session.user.id;

  // ✅ FIX 5, 6, 7 & 9: Run independent aggregations alongside the user fetch
  // Use Promise.all to fetch everything in parallel for maximum performance
  const [
    user, 
    quizAggregate, 
    totalQuizzes, 
    totalBookmarks, 
    gamificationSetting
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        quizScores: {
          orderBy: { createdAt: "desc" },
          take: 5, // UI display only
          include: {
            topic: { select: { title: true } } // ✅ FIX 3: Fetch title securely
          }
        },
        bookmarks: {
          orderBy: { createdAt: "desc" },
          take: 10, // UI display only
          include: { 
            topic: { select: { slug: true, title: true } } // ✅ FIX 2: Correct Schema Relation
          }
        }
      }
    }),
    // Calculate accurate totals across ALL quizzes, not just the latest 5
    prisma.quizScore.aggregate({
      where: { userId },
      _sum: { score: true, totalMarks: true }
    }),
    prisma.quizScore.count({ where: { userId } }),
    prisma.bookmark.count({ where: { userId } }),
    prisma.platformSetting.findUnique({ where: { key: "XP_QUIZ" } })
  ]);

  if (!user) redirect("/login");

  // Calculate XP dynamically based on system setting.
  const XP_PER_SCORE = gamificationSetting ? Number(gamificationSetting.value) : 20;

  // ✅ FIX 7: Calculate True XP based on aggregated scores from database
  const totalMarksScored = quizAggregate._sum.score || 0;
  const totalMarksPossible = quizAggregate._sum.totalMarks || 0;
  
  const totalXp = totalMarksScored * XP_PER_SCORE; 
  const quizzesTaken = totalQuizzes;
  const accuracyPercent = totalMarksPossible > 0 ? Math.round((totalMarksScored / totalMarksPossible) * 100) : 0;
  
  // Dynamic Ranking System
  let rank = "Novice Learner";
  let rankColor = "text-gray-400";
  let rankBg = "bg-gray-400/10";
  let rankBorder = "border-gray-400/20";
  let nextLevelXp = 200;
  
  if (totalXp >= 1000) { 
    rank = "Code Master"; rankColor = "text-purple-400"; rankBg = "bg-purple-500/10"; rankBorder = "border-purple-500/20"; 
    nextLevelXp = 1000;
  } else if (totalXp >= 500) { 
    rank = "Pro Developer"; rankColor = "text-emerald-400"; rankBg = "bg-emerald-500/10"; rankBorder = "border-emerald-500/20"; nextLevelXp = 1000;
  } else if (totalXp >= 200) { 
    rank = "Rising Star"; rankColor = "text-amber-400"; rankBg = "bg-amber-500/10"; rankBorder = "border-amber-500/20"; nextLevelXp = 500;
  }

  const progressPercentage = totalXp >= 1000 ? 100 : Math.round((totalXp / nextLevelXp) * 100);

  // Profile Identity setup
  const displayName = user.name || "Student";
  const initials = displayName.charAt(0).toUpperCase();

  // ✅ FIX 1: Completely Type-Safe fallback to 0 until `currentStreak` is added to schema.
  // Removed `(user as any)` completely.
  const streak = 0; 

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10 relative overflow-hidden">
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#4F9DDE]/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto space-y-10 relative z-10 pt-16">
        
        {/* HEADER SECTION */}
        <div className="bg-[#131A29]/80 border border-white/10 p-8 rounded-3xl shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-[#0B0F17] border-4 border-[#4F9DDE]/30 flex items-center justify-center relative shadow-[0_0_30px_rgba(79,157,222,0.15)] text-3xl font-black text-[#4F9DDE]">
              {user.image ? (
                <Image src={user.image} alt={displayName} fill className="rounded-full object-cover" />
              ) : (
                initials
              )}
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-4 border-[#131A29] rounded-full" title="Active Learner"></div>
            </div>
            
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white mb-2">
                Hi, {displayName}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${rankBg} ${rankColor} ${rankBorder} flex items-center gap-1.5`}>
                  <Medal className="w-3.5 h-3.5" /> {rank}
                </span>
                <span className="text-sm text-gray-400 font-medium flex items-center gap-1">
                  <Activity className="w-4 h-4" /> Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
          
          <Link href="/topics" className="w-full md:w-auto bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-3 px-6 rounded-xl transition-all text-center flex items-center justify-center gap-2">
            Continue Learning <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* STATS & PROGRESS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* XP Card */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-amber-500 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-amber-500/50 transition-colors">
            <div className="flex items-center justify-between mb-4">
              {/* ✅ FIX 4: Re-labeled to "Total Quiz XP" for honesty and clarity */}
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Total Quiz XP</h3>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <Zap className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{totalXp} <span className="text-lg text-gray-500 font-medium">XP</span></p>
            
            <div className="mt-6">
              <div className="flex justify-between text-xs text-gray-400 mb-2 font-medium">
                <span>{totalXp >= 1000 ? "Maximum Rank Achieved! 🏆" : "Progress to next rank"}</span>
                {totalXp < 1000 && <span className="text-amber-400">{totalXp} / {nextLevelXp} XP</span>}
              </div>
              <div className="w-full bg-[#0B0F17] rounded-full h-2.5 border border-white/5">
                <div className="bg-amber-500 h-2.5 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all duration-1000" style={{ width: `${progressPercentage}%` }}></div>
              </div>
            </div>
          </div>

          {/* Quizzes Card */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-[#B57BEE] rounded-2xl p-6 shadow-xl group hover:border-[#B57BEE]/50 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Quizzes Conquered</h3>
              <div className="p-2.5 rounded-xl bg-[#B57BEE]/10 text-[#B57BEE] border border-[#B57BEE]/20">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{quizzesTaken}</p>
            <div className="mt-4 text-xs text-[#B57BEE] flex items-center gap-1 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" /> {accuracyPercent}% average accuracy
            </div>
          </div>

          {/* Streak/Activity Card */}
          <div className="bg-[#131A29] border border-white/10 border-t-4 border-t-emerald-500 rounded-2xl p-6 shadow-xl group hover:border-emerald-500/50 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-bold uppercase tracking-wider text-xs">Learning Streak</h3>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Flame className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-white">{streak} <span className="text-lg text-gray-500 font-medium">Days</span></p>
            <div className="mt-4 text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              {streak > 0 ? <><Flame className="w-3.5 h-3.5" /> Keep the fire burning!</> : "Complete a lesson to start your streak!"}
            </div>
          </div>
        </div>

        {/* LOWER SECTION: Bookmarks & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Bookmarks List */}
          <div className="bg-[#131A29] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/10 bg-[#0B0F17]/50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-[#4F9DDE]" /> Saved Lessons
              </h2>
              {/* ✅ FIX 9: True Count Displayed! */}
              <span className="text-xs font-bold text-[#4F9DDE] bg-[#4F9DDE]/10 px-3 py-1 rounded-full border border-[#4F9DDE]/20">
                {totalBookmarks} Total
              </span>
            </div>
            
            <div className="p-6">
              {user.bookmarks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>You haven't bookmarked any lessons yet.</p>
                  <Link href="/topics" className="text-[#4F9DDE] text-sm hover:underline mt-2 inline-block font-medium">Explore Library</Link>
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {user.bookmarks.map((bookmark) => (
                    // ✅ FIX 2: Exact relation mapping `bookmark.topic.slug` and `bookmark.topic.title`
                    <Link 
                      href={`/topic/${bookmark.topic?.slug || ''}`} 
                      key={bookmark.id}
                      className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-[#0B0F17] hover:border-[#4F9DDE]/50 hover:bg-white/5 transition-all group"
                    >
                      <div className="truncate pr-4">
                        <p className="font-bold text-white text-sm truncate group-hover:text-[#4F9DDE] transition-colors">
                          {bookmark.topic?.title || "Deleted Lesson"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{formatDate(bookmark.createdAt)}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-[#4F9DDE] flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Quiz Activity */}
          <div className="bg-[#131A29] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/10 bg-[#0B0F17]/50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-amber-500" /> Recent Quiz Scores
              </h2>
            </div>
            
            <div className="p-6">
              {user.quizScores.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No quizzes taken yet.</p>
                  <p className="text-sm mt-1">Complete a lesson to earn XP!</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {user.quizScores.map((score) => (
                    <div key={score.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-[#0B0F17]">
                      <div>
                        {/* ✅ FIX 3: Fully Type-Safe rendering without `as any` */}
                        <p className="font-bold text-white text-sm capitalize">
                          {score.topic?.title || "Unknown Topic"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{formatDate(score.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-white">{score.score} <span className="text-gray-500">/ {score.totalMarks}</span></span>
                        <p className="text-xs text-amber-400 font-bold mt-0.5">+{score.score * XP_PER_SCORE} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}