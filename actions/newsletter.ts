"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

// ✅ FIX 5: Strict Type Definition for prevState
export interface NewsletterState {
  success: boolean;
  message?: string;
  error?: string | null;
}

// ✅ FIX 4: Email Normalization (trim + toLowerCase)
const schema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Please enter a valid email address." }),
});

export async function subscribeToNewsletter(
  prevState: NewsletterState, 
  formData: FormData
): Promise<NewsletterState> {
  
  // ✅ FIX 7 (Part 1): Basic Spam Protection (Honeypot Check)
  // Bots aksar saare hidden fields bhar dete hain. Agar isme data hai, matlab bot hai.
  const honeypot = formData.get("b_email_trap");
  if (honeypot) {
    // Silently reject the bot without telling them they are blocked
    return { success: true, message: "Successfully joined!", error: null };
  }

  const email = formData.get("email");
  const validatedFields = schema.safeParse({ email });

  // Handle Validation Errors
  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.email?.[0],
      success: false,
    };
  }

  const cleanEmail = validatedFields.data.email;

  try {
    // ✅ FIX 1 & 3: Actual Database Integration utilizing the existing `Lead` model
    await prisma.lead.create({
      data: {
        email: cleanEmail,
        // Optional: Agar aapke Lead model me 'source' field hai, toh usko mention kar sakte hain
        // source: "Newsletter_Footer" 
      },
    });

    return {
      success: true,
      message: "Successfully joined! Check your inbox soon.",
      error: null,
    };

  } catch (e: any) {
    // ✅ FIX 2: Duplicate Email Handling
    // Prisma returns "P2002" when a unique constraint (like @unique on email) fails
    if (e.code === "P2002") {
      return {
        success: true, // Hum isko success manenge taaki user confuse na ho
        message: "You're already on the list! Welcome back.",
        error: null,
      };
    }

    console.error("Newsletter Subscription Error:", e);
    return {
      success: false,
      error: "Something went wrong connecting to the server. Please try again later.",
    };
  }
}