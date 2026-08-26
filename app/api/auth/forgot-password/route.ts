import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import crypto from "crypto";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid email address format" }, { status: 400 });
    }

    // 1. Normalize Email
    const email = result.data.email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email } });
    
    // Security Best Practice: Never reveal if email exists or not (prevent enumeration)
    if (!user) {
      return NextResponse.json({ 
        success: true, 
        message: "If the email exists, a password reset link has been sent." 
      });
    }

    // 2. Clear old tokens for this email
    await prisma.passwordResetToken.deleteMany({ where: { email } });

    // 3. Generate Raw Token and Hash it for DB storage
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    
    // 4. Set Expiry (1 Hour from now)
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    await prisma.passwordResetToken.create({
      data: { 
        email, 
        token: tokenHash, // Store HASH in DB, not raw token
        expiresAt 
      },
    });

    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || "https://skilluplearn.in"}/reset-password?token=${rawToken}`;

    // TODO: Integrate Resend API here to send `resetLink` via email
    // console.log("Password Reset Link:", resetLink); // For debugging in development

    return NextResponse.json({ 
      success: true, 
      message: "Password reset instructions sent to your email." 
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}