import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

// ✅ FIX 6: Using POST for semantic correctness of "Reset Action"
export async function POST(
  req: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Super Admin Authorization
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json(
        { error: "Forbidden: Super Admin access required" },
        { status: 403 }
      );
    }

    const resolvedParams = await params;
    const id = resolvedParams.id.trim();

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // 2. Prevent Self-Reset (Accidental self-destruction prevention)
    if (id === session.user.id) {
      return NextResponse.json(
        { error: "You cannot reset your own Super Admin progress." },
        { status: 400 }
      );
    }

    // 3. Verify Target User
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // ✅ FIX 5 & 7: Full Progress Reset inside a guaranteed Transaction
    await prisma.$transaction(async (tx) => {
      // Wipe all related progress tables
      await tx.quizScore.deleteMany({ where: { userId: id } });
      await tx.topicProgress.deleteMany({ where: { userId: id } });
      await tx.questionAttempt.deleteMany({ where: { userId: id } });
      await tx.badge.deleteMany({ where: { userId: id } }); 

      // ✅ FIX 8: Write to AuditLog (Extremely important for destructive actions)
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "RESET_USER_PROGRESS",
          details: JSON.stringify({ 
            targetUserId: id, 
            targetUserName: existingUser.name 
          }),
        },
      });
    });

    return NextResponse.json({ 
      success: true, 
      message: "User progress completely reset." 
    });
  } catch (error) {
    // ✅ FIX 12: Proper Server Error Logging
    console.error("Admin User Reset Progress Error:", error);
    return NextResponse.json(
      { error: "Failed to reset user progress" },
      { status: 500 }
    );
  }
}