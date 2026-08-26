import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // ✅ FIX 4: Singleton Prisma
import { requireSuperAdmin } from "@/lib/auth"; // ✅ FIX 1: Super Admin Auth
import { z } from "zod";

// ✅ FIX 2: Strict boolean validation
const updateBanSchema = z.object({
  isBanned: z.boolean(),
});

export async function PATCH(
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

    // ✅ FIX 13: ID Validation
    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // ✅ FIX 10: Prevent Self-Ban
    if (id === session.user.id) {
      return NextResponse.json(
        { error: "You cannot modify your own admin account status." },
        { status: 400 }
      );
    }

    // 2. Validate Body
    const body = await req.json();
    const result = updateBanSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid request data", details: result.error.flatten() },
        { status: 400 }
      );
    }

    // 3. Verify Target User
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, isBanned: true }, // ✅ FIX 9: Explicit existence check
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 4. Transaction: Safe Update & Audit Logging
    const safeUser = await prisma.$transaction(async (tx) => {
      // ✅ FIX 3: STRICT select to prevent password hash leaks
      const updated = await tx.user.update({
        where: { id },
        data: { isBanned: result.data.isBanned },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          isBanned: true,
        }, 
      });

      // ✅ FIX 8: Write to AuditLog
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: result.data.isBanned ? "BAN_USER" : "UNBAN_USER",
          details: JSON.stringify({ targetUserId: id }),
        },
      });

      return updated;
    });

    return NextResponse.json({ success: true, user: safeUser });
  } catch (error) {
    // ✅ FIX 12: Proper Server Error Logging
    console.error("Admin User PATCH Error:", error);
    return NextResponse.json(
      { error: "Failed to update user status" },
      { status: 500 }
    );
  }
}