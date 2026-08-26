import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { z } from "zod";

// Strict validation ensuring no random keys or invalid data types are saved
const gamificationSchema = z.object({
  XP_QUIZ: z.coerce.number().int().min(0).max(10000),
  XP_READ: z.coerce.number().int().min(0).max(10000),
  XP_LOGIN: z.coerce.number().int().min(0).max(10000),
  STREAK_3: z.string().trim().min(1).max(200),
  STREAK_7: z.string().trim().min(1).max(200),
  STREAK_30: z.string().trim().min(1).max(200),
});

export async function GET() {
  try {
    const session = await requireSuperAdmin();
    if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const settings = await prisma.platformSetting.findMany({
      where: { key: { in: ["XP_QUIZ", "XP_READ", "XP_LOGIN", "STREAK_3", "STREAK_7", "STREAK_30"] } },
    });

    const config: Record<string, string> = {};
    settings.forEach(setting => { config[setting.key] = setting.value; });

    return NextResponse.json(config, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSuperAdmin();
    if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    
    // Zod Parsing
    const result = gamificationSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid data", details: result.error.flatten() }, { status: 400 });
    }

    const data = result.data;

    // Transaction: Save settings AND create Audit Log together
    await prisma.$transaction(async (tx) => {
      // 1. Upsert all valid keys
      for (const [key, value] of Object.entries(data)) {
        await tx.platformSetting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        });
      }

      // 2. Create Audit Log for traceability
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "UPDATE_GAMIFICATION_RULES",
          details: JSON.stringify(data),
        }
      });
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Save Gamification Settings Error:", error);
    return NextResponse.json({ error: "Failed to save rules" }, { status: 500 });
  }
}