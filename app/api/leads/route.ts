import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Singleton Prisma instance
import { Prisma } from "@prisma/client";
import { z } from "zod";

// ✅ FIX 2, 5, 13: Strict Zod Validation with normalization
const leadSchema = z.object({
  email: z
    .string()
    .trim() // Removes accidental spaces
    .toLowerCase() // Normalizes email for accurate uniqueness check
    .email("Invalid email address format")
    .max(254, "Email is too long"),
  
  // ✅ FIX 10 & 11: Optional source tracking (Future-proofing)
  source: z.string().trim().max(100).optional().default("organic"),
});

export async function POST(req: NextRequest) {
  try {
    // ✅ FIX 8 & 9: Note for Production
    // Ideally, IP-based rate limiting or Cloudflare Turnstile token validation 
    // should be handled either in Middleware or right here before parsing.

    const body = await req.json();

    // Safe Parsing
    const result = leadSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid request data", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { email, source } = result.data;

    // Database operation
    await prisma.lead.create({
      data: {
        email,
        // source, // Uncomment if you add 'source' to your Prisma Lead model later
      },
    });

    // ✅ FIX 6 & 7: Clean, minimal response without exposing DB IDs or timestamps
    return NextResponse.json(
      {
        success: true,
        message: "Roadmap will be sent to your email.",
      },
      { status: 201 } // 201 Created
    );

  } catch (error) {
    // ✅ FIX 3 & 4: Specific Prisma error handling for duplicate emails
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 } // 409 Conflict is semantically correct here
      );
    }

    // Server-side logging for unexpected issues
    console.error("Lead creation error:", error);

    return NextResponse.json(
      { error: "Failed to save email. Please try again later." },
      { status: 500 }
    );
  }
}