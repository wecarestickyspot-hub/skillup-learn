import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Next.js 15+ standard
) {
  try {
    // 1. Resolve Params & Authenticate
    const resolvedParams = await params;
    const notificationId = resolvedParams.id;
    
    const session = await requireSession();

    // 2. Strict Security: Block unauthenticated access
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const userId = session.user.id;

    // 3. Database Update with IDOR Protection
    // Note: Hum `update` ki jagah `updateMany` use kar rahe hain kyunki 
    // unique filter mein hume `userId` bhi match karna hai security ke liye.
    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId: userId, // 🔐 THE WALL: Sirf wahi notif update hogi jo is user ki hai
      },
      data: {
        isRead: true,
      },
    });

    // 4. Verification: Check if anything was actually updated
    if (result.count === 0) {
      return NextResponse.json(
        { error: "Notification not found or unauthorized to modify." },
        { status: 404 }
      );
    }

    // 5. Success Response
    return NextResponse.json(
      { success: true, message: "Notification marked as read" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error marking individual notification as read:", error);
    return NextResponse.json(
      { error: "Failed to mark notification as read." },
      { status: 500 }
    );
  }
}