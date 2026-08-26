import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Next.js 15+ App Router format
) {
  try {
    // 1. Authentication & Authorization
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    // Await params per Next.js requirements
    const resolvedParams = await params;
    const id = resolvedParams.id;

    if (!id) {
      return NextResponse.json({ error: "Question ID required" }, { status: 400 });
    }

    // 2. Verify Question Exists
    const existingQuestion = await prisma.question.findUnique({
      where: { id },
      select: { id: true, topicId: true, question: true },
    });

    if (!existingQuestion) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    // 3. Prisma Transaction for Delete & Audit Log
    await prisma.$transaction(async (tx) => {
      // Delete Question
      await tx.question.delete({
        where: { id },
      });

      // Log the Deletion Action
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "DELETE_QUESTION",
          details: JSON.stringify({
            questionId: existingQuestion.id,
            topicId: existingQuestion.topicId,
            questionTextSnippet: existingQuestion.question.substring(0, 50)
          }),
        }
      });
    });

    // 4. Return success status
    return NextResponse.json({ success: true, message: "Question deleted successfully" }, { status: 200 });

  } catch (error) {
    console.error("Quiz Deletion Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}