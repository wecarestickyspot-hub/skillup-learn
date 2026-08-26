import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

// Cache metrics for 1 hour to reduce DB load
export const getDashboardMetrics = unstable_cache(
  async () => {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // ✅ FIX: Parallel Execution
    const [
      dauData,
      mauData,
      progressStats,
      completedTopics,
      totalRegisteredUsers,
      usersStartedTopicData,
      usersAttemptedQuizData,
      usersCompletedQuizData,
      questionAttemptAggregations
    ] = await Promise.all([
      // ✅ FIX 4 (P1): Only count SUCCESSFUL logins for DAU/MAU
      prisma.loginLog.groupBy({ 
        by: ['userId'], 
        where: { createdAt: { gte: oneDayAgo }, status: "SUCCESS" } 
      }),
      prisma.loginLog.groupBy({ 
        by: ['userId'], 
        where: { createdAt: { gte: thirtyDaysAgo }, status: "SUCCESS" } 
      }),
      
      // Progress KPIs
      prisma.topicProgress.aggregate({ _avg: { timeSpent: true }, _count: { _all: true } }),
      prisma.topicProgress.count({ where: { status: "COMPLETED" } }),
      
      // Funnel Baseline
      prisma.user.count(),
      
      // Funnel Stages (Unique Users)
      prisma.topicProgress.groupBy({ by: ['userId'] }),
      prisma.questionAttempt.groupBy({ by: ['userId'] }),
      prisma.quizScore.groupBy({ by: ['userId'] }),
      
      // ✅ FIX 2 & 5 (P1): Group attempts by question AND correctness to find Heatmap data
      prisma.questionAttempt.groupBy({
        by: ['questionId', 'isCorrect'],
        _count: { _all: true }
      })
    ]);

    // --- 1. COMPUTE KPIS ---
    const avgSeconds = progressStats._avg.timeSpent ? Math.floor(progressStats._avg.timeSpent) : 0;
    const avgTimeFormatted = `${Math.floor(avgSeconds / 60)}m ${avgSeconds % 60}s`;
    const totalProgressRecords = progressStats._count._all;
    
    // ✅ FIX 6: Clarified semantics: "What % of started topics are completed?"
    const completionRate = totalProgressRecords > 0 
      ? Math.round((completedTopics / totalProgressRecords) * 100) 
      : 0;


    // --- 2. FUNNEL ASSEMBLY ---
    // ✅ FIX 7 (P1): Changed "Completed Quiz" to "Submitted Quiz" for better semantic accuracy
    const funnel = [
      { stage: "Registered", count: totalRegisteredUsers, percentage: 100 },
      { 
        stage: "Started Topic", 
        count: usersStartedTopicData.length, 
        percentage: totalRegisteredUsers > 0 ? Math.round((usersStartedTopicData.length / totalRegisteredUsers) * 100) : 0 
      },
      { 
        stage: "Attempted Quiz", 
        count: usersAttemptedQuizData.length, 
        percentage: totalRegisteredUsers > 0 ? Math.round((usersAttemptedQuizData.length / totalRegisteredUsers) * 100) : 0 
      },
      { 
        stage: "Submitted Quiz", 
        count: usersCompletedQuizData.length, 
        percentage: totalRegisteredUsers > 0 ? Math.round((usersCompletedQuizData.length / totalRegisteredUsers) * 100) : 0 
      }
    ];


    // --- 3. HEATMAP DATA ASSEMBLY (The Core Fix) ---
    // A) Process Prisma raw group into structured object
    const qStats: Record<string, { total: number; correct: number }> = {};
    for (const stat of questionAttemptAggregations) {
      if (!qStats[stat.questionId]) {
        qStats[stat.questionId] = { total: 0, correct: 0 };
      }
      qStats[stat.questionId].total += stat._count._all;
      if (stat.isCorrect) {
        qStats[stat.questionId].correct += stat._count._all;
      }
    }

    // B) Calculate Accuracy and filter out outliers (e.g., questions attempted only 1 time)
    const MIN_ATTEMPTS_THRESHOLD = 3; 
    
    const scoredQuestions = Object.entries(qStats)
      .map(([id, stats]) => ({
        id,
        totalAttempts: stats.total,
        accuracy: Math.round((stats.correct / stats.total) * 100)
      }))
      .filter(q => q.totalAttempts >= MIN_ATTEMPTS_THRESHOLD)
      .sort((a, b) => a.accuracy - b.accuracy) // Lowest accuracy first (Problem Questions)
      .slice(0, 5); // Take top 5 worst performing questions

    // C) Fetch readable strings (Question Text and Topic Text) for the worst questions
    let problemQuestions: { q: string; topic: string; accuracy: number; totalAttempts: number }[] = [];
    let worstQuestion = null;
    const hasData = scoredQuestions.length > 0;

    if (hasData) {
      const questionDetails = await prisma.question.findMany({
        where: { id: { in: scoredQuestions.map(q => q.id) } },
        select: { id: true, question: true, topic: { select: { title: true } } }
      });

      // Construct exactly what the QuizHeatmap.tsx component expects
      problemQuestions = scoredQuestions.map(sq => {
        const detail = questionDetails.find(qd => qd.id === sq.id);
        return {
          q: detail ? detail.question : "Deleted Question",
          topic: detail?.topic?.title || "Unknown Topic",
          accuracy: sq.accuracy,
          totalAttempts: sq.totalAttempts
        };
      });

      // The 0th index is the absolute lowest accuracy (sorted ASC above)
      worstQuestion = problemQuestions[0] || null;
    }

    // ✅ FIX 1: Exact matching return payload for the Page & Component
    return {
      kpis: {
        dau: dauData.length,
        mau: mauData.length,
        avgTimeFormatted,
        completionRate
      },
      funnel,
      problemQuestions,
      worstQuestion,
      hasData
    };
  },
  ['admin-analytics-metrics'],
  { revalidate: 3600 }
);