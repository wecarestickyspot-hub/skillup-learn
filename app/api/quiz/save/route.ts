import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { z } from "zod";

// ✅ 1 & 4. Validate request with Zod (Never trust client scores, only raw answers)
const quizSaveSchema = z.object({
  topicId: z.string().trim().min(1),
  answers: z.array(
    z.object({
      questionId: z.string().trim().min(1),
      selectedAnswer: z.number().int().min(0),
    })
  ).min(1, "At least one answer must be submitted"),
});

export async function POST(req: NextRequest) {
  try {
    // ✅ 2. Logged-in user identify karo securely
    const session = await requireSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    // Parse Payload
    const body = await req.json();
    const result = quizSaveSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { topicId, answers } = result.data;

    // ✅ 3 & 5. Find Topic and associated Questions
    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: { 
        questions: { select: { id: true, correctAnswer: true } } 
      }
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    // Convert questions array to a Map for O(1) fast lookups
    const questionMap = new Map(topic.questions.map(q => [q.id, q]));

    // ✅ 6 & 7. Server-Side Verification and Score Calculation
    let score = 0;
    const totalMarks = topic.questions.length;
    const attemptRecords: { userId: string; questionId: string; isCorrect: boolean }[] = [];

    for (const answer of answers) {
      const dbQuestion = questionMap.get(answer.questionId);
      
      // Ignore if client sends an invalid/fake questionId
      if (!dbQuestion) continue;

      const isCorrect = dbQuestion.correctAnswer === answer.selectedAnswer;
      if (isCorrect) {
        score++;
      }

      attemptRecords.push({
        userId,
        questionId: dbQuestion.id,
        isCorrect,
      });
    }

    // ✅ 10. Fetch Centralized XP Setting
    const gamificationSetting = await prisma.platformSetting.findUnique({
      where: { key: "XP_QUIZ" }
    });
    const XP_PER_SCORE = gamificationSetting ? Number(gamificationSetting.value) : 20;
    const xpEarned = score * XP_PER_SCORE;

    // ✅ 8 & 9. Database Transaction (Atomic Save)
    await prisma.$transaction(async (tx) => {
      // Step A: Save individual question attempts for heatmap analytics
      if (attemptRecords.length > 0) {
        await tx.questionAttempt.createMany({
          data: attemptRecords,
        });
      }

      // Step B: Save final QuizScore record
      await tx.quizScore.create({
        data: {
          userId,
          topicId,
          score,
          totalMarks,
        },
      });

      // Step C (Future): Agar aapne User table me 'xp' field add kiya ya XPTransaction banaya,
      // toh wo record yahan atomic tareeke se add/update hoga. 
      // Example:
      // await tx.user.update({ where: { id: userId }, data: { xp: { increment: xpEarned } } });
    });

    // ✅ 11. Return Calculated Response
    return NextResponse.json({
      success: true,
      score,
      totalMarks,
      xpEarned,
      message: "Quiz saved successfully!",
    }, { status: 200 });

  } catch (error) {
    console.error("Quiz Save API Error:", error);
    return NextResponse.json(
      { error: "Failed to save quiz results." },
      { status: 500 }
    );
  }
}