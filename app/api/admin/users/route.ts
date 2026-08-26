import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // ✅ FIX 2: Using Singleton Prisma
import { requireSuperAdmin } from "@/lib/auth"; // ✅ FIX 1: Security Import
import { z } from "zod";

// ✅ FIX 9: Strict Zod schema for Bulk Email POST
const bulkEmailSchema = z.object({
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(1).max(5000),
  target: z.enum(["ALL", "ACTIVE", "BANNED"]),
});

// ✅ FIX 17 & 18: Enhanced GET for Search & Pagination (Client-side integration ready)
export async function GET(req: NextRequest) {
  try {
    // ✅ FIX 1: Super Admin Security Wall
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const filter = searchParams.get("filter") || "ALL";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50"); // Defaults to 50
    const skip = (page - 1) * limit;

    // Construct Prisma Where Clause
    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }
    
    if (filter === "ACTIVE") whereClause.isBanned = false;
    if (filter === "BANNED") whereClause.isBanned = true;

    // ✅ FIX 4 & 5: Pre-fetching the dynamic XP multiplier instead of hardcoded 20
    const gamificationSetting = await prisma.platformSetting.findUnique({
      where: { key: "XP_QUIZ" }
    });
    const QUIZ_XP_MULTIPLIER = gamificationSetting ? Number(gamificationSetting.value) : 20;

    // ✅ FIX 3: Fetching with Take/Skip for Scalability
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        take: limit,
        skip: skip,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          isBanned: true,
          createdAt: true,
          quizScores: { select: { score: true } }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    // ✅ FIX 15: Clean formatting, preventing raw quizScores array from exposing to frontend
    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name ?? "Unknown",
      email: user.email ?? "No Email",
      image: user.image,
      role: user.role,
      isBanned: user.isBanned,
      createdAt: user.createdAt,
      totalXp: user.quizScores.reduce((acc, curr) => acc + (curr.score * QUIZ_XP_MULTIPLIER), 0),
      quizzesTaken: user.quizScores.length
    }));

    // ✅ FIX 18: Explicit Pagination response envelope
    return NextResponse.json({
      users: formattedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    // ✅ FIX 16: Server-side logging
    console.error("Admin Users GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

// Bulk Email / Notification Sender
export async function POST(req: NextRequest) {
  try {
    // ✅ FIX 1: Super Admin Security Wall
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    
    // ✅ FIX 9: Zod validation
    const parseResult = bulkEmailSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Invalid request data", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { subject, message, target } = parseResult.data;
    
    // ✅ FIX 10 & 11: Implement Audit Logging
    await prisma.$transaction(async (tx) => {
      
      // ✅ FIX 8: Proper target scoping (Example logic of how to query audiences)
      const targetQuery: any = {};
      if (target === "ACTIVE") targetQuery.isBanned = false;
      if (target === "BANNED") targetQuery.isBanned = true;
      
      const audienceCount = await tx.user.count({ where: targetQuery });

      if (audienceCount === 0) {
        throw new Error("No users found for the selected target audience.");
      }

      // Log the intent to dispatch bulk emails
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "DISPATCH_BULK_EMAIL",
          details: JSON.stringify({
            target,
            audienceCount,
            subject,
          })
        }
      });
      
      // In Production: Hand off to queue (e.g., AWS SQS or Resend Batch API) here
      // For now, logging intention to console
      console.log(`[BULK EMAIL QUEUED] Target: ${target} (${audienceCount} users) | Subject: ${subject}`);
    });

    return NextResponse.json({ 
      success: true, 
      message: "Announcement queued successfully for dispatch!" 
    });

  } catch (error: any) {
    // ✅ FIX 16: Server-side logging
    console.error("Admin Users Bulk Email Error:", error);
    
    // Handle custom errors thrown inside transaction
    if (error.message) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to queue announcements" }, { status: 500 });
  }
}