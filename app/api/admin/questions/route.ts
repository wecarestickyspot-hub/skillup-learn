import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { z } from "zod";

// 1. Strict Zod Validation Schema
const createQuestionSchema = z.object({
  topicId: z.string().min(1, "Topic ID is required"),
  question: z.string().trim().min(5).max(1000),
  options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
  correctAnswer: z.number().int().min(0),
  explanation: z.string().trim().max(2000).optional().default(""),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  isPublished: z.boolean().default(true),
}).refine((data) => data.correctAnswer < data.options.length, {
  // Ensure correctAnswer index is not out of bounds of the options array
  message: "correctAnswer index must be within the options array bounds",
  path: ["correctAnswer"], 
});

export async function POST(req: NextRequest) {
  try {
    // 2. Authentication & Authorization (Absolute Security)
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const body = await req.json();

    // 3. Safe Parsing with Zod
    const parseResult = createQuestionSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const data = parseResult.data;

    // 4. Verify that the Topic actually exists
    const topic = await prisma.topic.findUnique({
      where: { id: data.topicId },
      select: { id: true, title: true },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    // 5. Prisma Interactive Transaction (All or Nothing)
    const newQuestion = await prisma.$transaction(async (tx) => {
      // Create Question
      const createdQ = await tx.question.create({
        data: {
          topicId: data.topicId,
          question: data.question,
          options: JSON.stringify(data.options), // Stored as a stringified array safely
          correctAnswer: data.correctAnswer,
          explanation: data.explanation,
          difficulty: data.difficulty,
          isPublished: data.isPublished,
        },
      });

      // Create Audit Log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "CREATE_QUESTION",
          details: JSON.stringify({
            questionId: createdQ.id,
            topicId: data.topicId,
            topicTitle: topic.title
          }),
        }
      });

      return createdQ;
    });

    // 6. Clean Response Payload & Semantic 201 Status
    return NextResponse.json({
      success: true,
      question: {
        id: newQuestion.id,
        topicId: newQuestion.topicId,
        question: newQuestion.question,
        options: JSON.parse(newQuestion.options),
        correctAnswer: newQuestion.correctAnswer,
        explanation: newQuestion.explanation,
        difficulty: newQuestion.difficulty,
        isPublished: newQuestion.isPublished,
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Quiz Creation Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}