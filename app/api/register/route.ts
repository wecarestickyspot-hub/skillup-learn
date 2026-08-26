import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Singleton Prisma import
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

// ✅ FIX 2, 3, 4, 14: Strict Zod validation with normalization built-in
const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z
    .string()
    .trim()
    .toLowerCase() // Prevents duplicate bypassing via case-sensitivity
    .email("Invalid email format")
    .max(254),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

// ✅ FIX 7: Configurable salt rounds with a secure default
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);

export async function POST(request: NextRequest) {
  try {
    // ✅ FIX 10: Note for Rate Limiting / Bot Protection
    // In a real production deployment, this is where you should check 
    // Cloudflare Turnstile tokens or Upstash Redis IP Rate Limits before parsing JSON.

    const body = await request.json();

    // Safe Payload Parsing
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid registration data", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // ✅ FIX 5, 12, 13: Let DB constraints handle duplicates to avoid race conditions.
    // Notice how 'role' and 'isBanned' are NOT passed here, enforcing Prisma's safe defaults.
    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    // ✅ FIX 8 & 9: Minimal response payload. No password leaks, no unnecessary IDs.
    return NextResponse.json(
      { 
        success: true, 
        message: "Account created successfully." 
      }, 
      { status: 201 }
    );

  } catch (error: any) {
    // ✅ FIX 5 & 6: Catch specific Prisma Unique Constraint Violation
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 } // Semantically correct 409 Conflict
      );
    }

    // ✅ FIX 15: Server-side logging for debugging
    console.error("Registration error:", error);

    return NextResponse.json(
      { error: "Internal Server Error. Please try again later." }, 
      { status: 500 }
    );
  }
}