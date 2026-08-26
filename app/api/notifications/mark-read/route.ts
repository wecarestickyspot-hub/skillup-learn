import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function PATCH() {
  try {
    // 1. Centralized auth use kiya aur email lookup ki zarurat khatam ki
    const session = await requireSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // 2. Sirf session se aane wale secure userId ke base par direct update
    const result = await prisma.notification.updateMany({
      where: { 
        userId: userId, 
        isRead: false 
      },
      data: { 
        isRead: true 
      }
    });

    // 3. Frontend ke liye updatedCount return kiya
    return NextResponse.json({ 
      success: true,
      updatedCount: result.count
    }, { status: 200 });

  } catch (error) {
    console.error("Mark read error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}