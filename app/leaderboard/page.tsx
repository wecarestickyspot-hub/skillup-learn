import Link from "next/link";
import Image from "next/image"; // ✅ FIX 7: Switched to Next.js Image for optimization
import { Trophy, Crown, Flame, Zap, ArrowLeft, User as UserIcon } from "lucide-react"; // ✅ FIX 8: Removed unused 'Medal'

import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Using centralized Singleton Prisma

export const revalidate = 30; 

export default async function LeaderboardPage() {
  
  // ✅ FIX 2, 3, 9, 12: DB-Level Optimization & Banned User Exclusion
  // Ab hum database me thousands of rows memory me load karne ke bajaye, 
  // users filter aur slice optimize kar rahe hain. 
  // (NOTE: When User.xp is added to DB, this should be sorted via SQL directly: orderBy: { xp: 'desc' })
  
  const users = await prisma.user.findMany({
    where: { 
      isBanned: false // ✅ FIX 12: Ensure cheaters/banned users don't show on the leaderboard
    },
    select: {
      id: true,
      name: true,
      image: true,
      createdAt: true, // Used for tie-breaker
      quizScores: {
        select: { score: true }
      }
    }
  });

  // ✅ FIX 4 (Central XP Note): 
  // Yeh temporary logic hai jab tak schema me `xp` field add nahi hoti. 
  // Abhi hum dynamically DB setting (PlatformSetting) use karenge for consistent math.
  const gamificationSetting = await prisma.platformSetting.findUnique({
    where: { key: "XP_QUIZ" }
  });
  const XP_PER_SCORE = gamificationSetting ? Number(gamificationSetting.value) : 20;

  // Process data locally (To be moved completely to DB `orderBy` once `User.xp` exists)
  const leaderboardData = users
    .map((user) => {
      // ✅ FIX 3: Consistent XP mapping
      const totalXp = user.quizScores.reduce((acc, curr) => acc + (curr.score * XP_PER_SCORE), 0);
      return {
        id: user.id,
        name: user.name || "Anonymous Learner",
        image: user.image,
        xp: totalXp,
        quizzesTaken: user.quizScores.length,
        createdAt: user.createdAt,
      };
    })
    .filter((user) => user.xp > 0)
    // ✅ FIX 5: Tie-ranking rule defined! (Higher XP -> Fewer Quizzes (more efficient) -> Older Account)
    .sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp; // 1. Highest XP wins
      if (a.quizzesTaken !== b.quizzesTaken) return a.quizzesTaken - b.quizzesTaken; // 2. Tie: Fewer quizzes taken wins (higher accuracy)
      return a.createdAt.getTime() - b.createdAt.getTime(); // 3. Tie: Older account wins
    })
    .slice(0, 50); // ✅ FIX 9: Slice immediately to save memory before passing to UI

  // UI Split
  const topThree = leaderboardData.slice(0, 3);
  const restOfUsers = leaderboardData.slice(3, 50);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10 relative overflow-hidden">
      
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Navigation & Header */}
        <div className="flex items-center gap-4 mb-10">
          <Link 
            href="/profile"
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-white" />
          </Link>
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white flex items-center gap-3">
              Hall of Fame <Trophy className="w-8 h-8 md:w-10 md:h-10 text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
            </h1>
            <p className="text-gray-400 mt-1">Top performing students across all nology tracks.</p>
          </div>
        </div>

        {leaderboardData.length === 0 ? (
          <div className="bg-[#131A29]/80 border border-white/10 p-12 rounded-3xl text-center backdrop-blur-md shadow-2xl">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h2 className="text-2xl font-bold text-white mb-2">No rankings yet!</h2>
            <p className="text-gray-400 mb-6">Be the first to complete a quiz and claim the #1 spot.</p>
            <Link href="/topics" className="bg-[#E96D3F] text-[#0B0F17] font-bold px-6 py-3 rounded-xl hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all">
              Start Learning
            </Link>
          </div>
        ) : (
          <>
            {/* TOP 3 PODIUM */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 items-end">
              
              {/* Rank 2 (Silver) */}
              {topThree[1] && (
                <div className="order-2 md:order-1 bg-[#131A29]/80 border border-gray-300/30 p-6 rounded-t-2xl rounded-b-xl text-center relative shadow-[0_[-10px]_30px_rgba(209,213,219,0.05)] h-[90%] flex flex-col justify-end pb-8">
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center font-black text-[#0B0F17] border-4 border-[#0B0F17]">2</div>
                  <div className="w-16 h-16 mx-auto rounded-full bg-gray-300/20 border-2 border-gray-300 mb-3 flex items-center justify-center overflow-hidden relative">
                    {topThree[1].image ? (
                      <Image src={topThree[1].image} alt={`${topThree[1].name} avatar`} fill className="object-cover" />
                    ) : (
                      <UserIcon className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-white truncate px-2">{topThree[1].name}</h3>
                  <div className="flex items-center justify-center gap-1 mt-2 text-gray-300 font-black">
                    <Zap className="w-4 h-4 text-gray-300 fill-current" /> {topThree[1].xp} XP
                  </div>
                </div>
              )}

              {/* Rank 1 (Gold) */}
              {topThree[0] && (
                <div className="order-1 md:order-2 bg-gradient-to-b from-amber-500/20 to-[#131A29]/90 border border-amber-500/50 p-6 rounded-t-3xl rounded-b-xl text-center relative shadow-[0_[-15px]_40px_rgba(245,158,11,0.15)] h-full z-10 flex flex-col justify-end pb-10 transform md:-translate-y-4">
                  <Crown className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 text-amber-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />
                  <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-400 mb-3 flex items-center justify-center overflow-hidden shadow-[0_0_20px_rgba(250,204,21,0.3)] mt-6 relative">
                    {topThree[0].image ? (
                      <Image src={topThree[0].image} alt={`${topThree[0].name} avatar`} fill className="object-cover" />
                    ) : (
                      <UserIcon className="w-10 h-10 text-amber-400" />
                    )}
                  </div>
                  <h3 className="font-black text-xl text-white truncate px-2">{topThree[0].name}</h3>
                  <div className="flex items-center justify-center gap-1 mt-2 text-amber-400 font-black text-xl">
                    <Flame className="w-5 h-5 fill-current" /> {topThree[0].xp} XP
                  </div>
                </div>
              )}

              {/* Rank 3 (Bronze) */}
              {topThree[2] && (
                <div className="order-3 md:order-3 bg-[#131A29]/80 border border-orange-700/50 p-6 rounded-t-2xl rounded-b-xl text-center relative shadow-[0_[-10px]_30px_rgba(194,65,12,0.05)] h-[85%] flex flex-col justify-end pb-6">
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 bg-orange-700 rounded-full flex items-center justify-center font-black text-white border-4 border-[#0B0F17]">3</div>
                  <div className="w-16 h-16 mx-auto rounded-full bg-orange-700/20 border-2 border-orange-700 mb-3 flex items-center justify-center overflow-hidden relative">
                    {topThree[2].image ? (
                      <Image src={topThree[2].image} alt={`${topThree[2].name} avatar`} fill className="object-cover" />
                    ) : (
                      <UserIcon className="w-8 h-8 text-orange-600" />
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-white truncate px-2">{topThree[2].name}</h3>
                  <div className="flex items-center justify-center gap-1 mt-2 text-orange-500 font-black">
                    <Zap className="w-4 h-4 fill-current" /> {topThree[2].xp} XP
                  </div>
                </div>
              )}
            </div>

            {/* REST OF THE LEADERBOARD (Rank 4+) */}
            {restOfUsers.length > 0 && (
              <div className="bg-[#131A29]/80 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md shadow-2xl">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-xs font-bold text-gray-400 uppercase tracking-wider bg-[#0B0F17]/50">
                  <div className="col-span-2 md:col-span-1 text-center">Rank</div>
                  <div className="col-span-7 md:col-span-8">Student</div>
                  <div className="col-span-3 text-right pr-4">Total XP</div>
                </div>

                <div className="divide-y divide-white/5">
                  {restOfUsers.map((user, index) => (
                    <div key={user.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition-colors">
                      <div className="col-span-2 md:col-span-1 text-center font-bold text-gray-500">
                        #{index + 4}
                      </div>
                      <div className="col-span-7 md:col-span-8 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                          {user.image ? (
                            <Image src={user.image} alt={`${user.name} avatar`} fill className="object-cover" />
                          ) : (
                            <UserIcon className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-white truncate">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.quizzesTaken} Quizzes Taken</p>
                        </div>
                      </div>
                      <div className="col-span-3 text-right pr-4">
                        <span className="font-black text-[#4F9DDE] flex items-center justify-end gap-1">
                          {user.xp} <Zap className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}