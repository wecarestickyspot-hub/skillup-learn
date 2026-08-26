import { NextResponse } from "next/server"; // ✅ FIX 1: NextRequest hataya
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// ✅ FIX 1: Removed unused 'req' parameter
export async function GET() {
  try {
    const session = await requireSession();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Run DB queries in parallel for performance
    const [gamificationSetting, quizAggregate] = await Promise.all([
      prisma.platformSetting.findUnique({ where: { key: "XP_QUIZ" } }),
      prisma.quizScore.aggregate({
        where: { userId },
        _sum: { score: true }
      })
    ]);

    // ✅ FIX 2: Explicitly documenting that this is currently Quiz XP ONLY.
    // TODO (Future Architecture): Create an `XPTransaction` table to sum all XP types 
    // (Lesson Completion, Badges, Achievements, Login XP) into a single source of truth.
    const XP_PER_SCORE = gamificationSetting ? Number(gamificationSetting.value) : 20;
    const totalQuizMarks = quizAggregate._sum.score || 0;
    
    const totalXp = totalQuizMarks * XP_PER_SCORE;

    // ✅ FIX 3: Streak 0 is hardcoded for safety instead of faking it.
    // TODO (Future Architecture): Calculate actual streak by evaluating the `LoginLog` 
    // table dates, or add `currentStreak` / `lastActivityAt` to the User schema.
    const streak = 0;

    return NextResponse.json({ 
      xp: totalXp, 
      streak 
    }, { status: 200 });

  } catch (error) {
    console.error("Error fetching user stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch user stats." }, 
      { status: 500 }
    );
  }
}