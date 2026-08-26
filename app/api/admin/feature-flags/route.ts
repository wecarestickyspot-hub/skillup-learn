import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { z } from "zod";

// ✅ FIX 3, 5, 6: Strict Zod validation for the exact payload shape
// Enforces 0-100 rollout bounds and strict boolean types.
const updateFlagsSchema = z.object({
  flags: z.array(
    z.object({
      key: z.string().trim().min(1),
      isEnabled: z.boolean(),
      rolloutPercentage: z.number().int().min(0).max(100),
    })
  ),
});

// GET: Retrieve all flags securely
export async function GET(req: NextRequest) {
  try {
    // ✅ FIX 1: Super Admin Security Wall
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    // ✅ FIX 2: Using singleton Prisma instance
    const flags = await prisma.featureFlag.findMany({
      orderBy: { key: 'asc' }
    });
    
    // ✅ FIX 10, 11, 12, 13: Removed DB createMany() side-effects from GET route.
    // Empty state is now correctly handled entirely by the frontend UI.
    return NextResponse.json(flags, { status: 200 });

  } catch (error) {
    // ✅ FIX 14: Proper server-side error logging
    console.error("Feature Flags GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch feature flags" }, { status: 500 });
  }
}

// POST: Batch Update Flags (Using POST for backward compatibility with frontend, acts as a batch PATCH)
export async function POST(req: NextRequest) {
  try {
    // ✅ FIX 1: Super Admin Security Wall
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    
    // ✅ FIX 3: Safe Parsing, preventing arbitrary payloads
    const parseResult = updateFlagsSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { flags } = parseResult.data;

    // ✅ FIX 8 & 9: Prisma Interactive Transaction for Atomicity & Audit Logging
    await prisma.$transaction(async (tx) => {
      for (const flag of flags) {
        // Fetch existing flag state first
        const existingFlag = await tx.featureFlag.findUnique({
          where: { key: flag.key },
          select: { name: true, isEnabled: true, rolloutPercentage: true }
        });

        // ✅ FIX 7: Prevents modifying arbitrary or non-existent keys
        if (!existingFlag) {
          throw new Error(`Feature flag with key '${flag.key}' not found.`);
        }

        // Only update and log if actual values changed
        const isChanged = existingFlag.isEnabled !== flag.isEnabled || 
                          existingFlag.rolloutPercentage !== flag.rolloutPercentage;

        if (isChanged) {
          // 1. Update the database
          await tx.featureFlag.update({
            where: { key: flag.key },
            data: { 
              isEnabled: flag.isEnabled, 
              rolloutPercentage: flag.rolloutPercentage 
            }
          });

          // 2. Write to Audit Log
          await tx.auditLog.create({
            data: {
              userId: session.user.id,
              action: "UPDATE_FEATURE_FLAG",
              details: JSON.stringify({
                key: flag.key,
                name: existingFlag.name,
                oldValue: {
                  isEnabled: existingFlag.isEnabled,
                  rolloutPercentage: existingFlag.rolloutPercentage,
                },
                newValue: {
                  isEnabled: flag.isEnabled,
                  rolloutPercentage: flag.rolloutPercentage,
                },
              }),
            }
          });
        }
      }
    });

    return NextResponse.json({ success: true, message: "Feature flags updated successfully!" }, { status: 200 });

  } catch (error: any) {
    // ✅ FIX 14: Proper server-side error logging
    console.error("Feature Flags POST Error:", error);
    
    // Handle the custom "not found" error thrown inside the transaction
    if (error.message && error.message.includes("not found")) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json({ error: "Failed to update feature flags" }, { status: 500 });
  }
}