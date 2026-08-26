import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth"; // ✅ FIX 11: Consistent Auth
import { prisma } from "@/lib/prisma"; // ✅ FIX 19: Singleton Prisma
import { z } from "zod";

// ✅ FIX 16: Centralized Status Constants
export const TOPIC_PROGRESS_STATUS = {
  STARTED: "STARTED",
  COMPLETED: "COMPLETED",
} as const;

// ✅ FIX 13 & 14 & 15: Strict Payload Validation (No 'isTrackCompleted' or 'category' from client)
const progressSchema = z.object({
  topicSlug: z.string().trim().min(1).max(200),
  timeSpent: z.number().int().min(0).max(86400).default(0), // Time tracked in seconds
});

export async function POST(req: NextRequest) {
  try {
    // ✅ FIX 11 & 12: Auth Guard and Direct User ID mapping (Zero extra DB query)
    const session = await requireSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    // Parse and Validate Input
    const body = await req.json();
    const result = progressSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: result.error.flatten() },
        { status: 400 }
      );
    }
    const { topicSlug, timeSpent } = result.data;

    // ✅ FIX 5 & 6: Verify Topic Exists and is Published
    const topic = await prisma.topic.findUnique({
      where: { slug: topicSlug },
      select: { id: true, category: true, isPublished: true }
    });

    if (!topic || !topic.isPublished) {
      return NextResponse.json({ error: "Topic not found or unavailable" }, { status: 404 });
    }

    // ✅ FIX 10: Run everything in a secure, ACID-compliant Transaction
    const responseData = await prisma.$transaction(async (tx) => {
      
      // Check current progress to prevent duplicate XP / Notifications
      const existingProgress = await tx.topicProgress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } }
      });

      const wasAlreadyCompleted = existingProgress?.status === TOPIC_PROGRESS_STATUS.COMPLETED;

      // ✅ FIX 4: Actually save/update TopicProgress securely
      await tx.topicProgress.upsert({
        where: { userId_topicId: { userId, topicId: topic.id } },
        update: {
          status: TOPIC_PROGRESS_STATUS.COMPLETED,
          timeSpent: { increment: timeSpent } // ✅ FIX 15: Aggregate timeSpent safely
        },
        create: {
          userId,
          topicId: topic.id,
          status: TOPIC_PROGRESS_STATUS.COMPLETED,
          timeSpent
        }
      });

      let trackCompletedJustNow = false;

      // ✅ FIX 3 & 9: Only award XP and check track completion if newly completed
      if (!wasAlreadyCompleted) {
        
        // ✅ FIX 1: Missing XP field in schema.
        // NOTE: Direct User.xp mutation is removed to prevent Prisma crash.
        // Uncomment/Update below once XP schema is decided (e.g. XPTransaction table or User.xp)

        await tx.xPTransaction.create({
          data: { userId, amount: 15, reason: "TOPIC_COMPLETED", referenceId: topic.id }
        });
      

        // ✅ FIX 7 & 8: Server-side validation of Track Completion
        // Get all published topics in this specific category
        const categoryTopics = await tx.topic.findMany({
          where: { category: topic.category, isPublished: true },
          select: { id: true }
        });

        const categoryTopicIds = categoryTopics.map(t => t.id);

        // Count how many of these the user has actually completed
        const userCompletedCount = await tx.topicProgress.count({
          where: {
            userId,
            topicId: { in: categoryTopicIds },
            status: TOPIC_PROGRESS_STATUS.COMPLETED
          }
        });

        // If counts match, they just finished the track
        if (userCompletedCount === categoryTopics.length && categoryTopics.length > 0) {
          trackCompletedJustNow = true;

          // Extra safety to prevent duplicate track completion notifications
          const existingNotif = await tx.notification.findFirst({
            where: { 
              userId, 
              type: "ACHIEVEMENT", 
              title: `${topic.category} Track Complete! 🎉` 
            }
          });

          if (!existingNotif) {
            await tx.notification.create({
              data: {
                userId,
                type: "ACHIEVEMENT",
                title: `${topic.category} Track Complete! 🎉`,
                message: `Congratulations! You have successfully completed the '${topic.category}' track.`,
                link: "/profile",
              }
            });
          }
        }
      }

      return {
        alreadyCompleted: wasAlreadyCompleted,
        trackCompletedJustNow
      };
    });

    return NextResponse.json({ 
      success: true, 
      message: responseData.alreadyCompleted 
        ? "Progress time updated." 
        : "Topic marked as completed!",
      trackCompleted: responseData.trackCompletedJustNow
    }, { status: 200 });

  } catch (error) {
    console.error("Progress Save Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}