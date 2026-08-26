import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; 
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";
import { z } from "zod";

const bookmarkSchema = z.object({
  topicSlug: z.string().trim().min(1).max(200),
  bookmarked: z.boolean(),
});

// PUT: Set Desired Bookmark State (Idempotent)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = bookmarkSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid bookmark data", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { topicSlug, bookmarked } = result.data;
    const userId = session.user.id; 

    // ✅ Pehle exact Topic fetch karo taaki uska `id` mil sake
    const topic = await prisma.topic.findUnique({
      where: { slug: topicSlug },
      select: { id: true, isPublished: true }, // Hamein sirf ID chahiye DB link ke liye
    });

    if (!topic || !topic.isPublished) {
      return NextResponse.json(
        { error: "Topic not available or unpublished" },
        { status: 404 }
      );
    }

    if (bookmarked) {
      // ✅ FIX 1 & 2: `userId_topicId` use kiya aur payload se `title`/`topicSlug` hata diya
      await prisma.bookmark.upsert({
        where: {
          userId_topicId: { userId, topicId: topic.id }, 
        },
        update: {}, // If it exists, do nothing (Idempotent)
        create: {
          userId,
          topicId: topic.id, // Strictly using relations!
        },
      });

      return NextResponse.json({ bookmarked: true }, { status: 200 });

    } else {
      // Unsave Action
      // ✅ FIX 3: deleteMany me `topicId` pass kiya
      await prisma.bookmark.deleteMany({
        where: { userId, topicId: topic.id },
      });

      return NextResponse.json({ bookmarked: false }, { status: 200 });
    }
  } catch (error) {
    console.error("Bookmark PUT Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// GET: Current Bookmark Status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const topicSlug = searchParams.get('topicSlug');
    
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.id || !topicSlug) {
      return NextResponse.json({ bookmarked: false });
    }

    const userId = session.user.id; 

    // ✅ FIX 4: GET request mein pehle Topic fetch karna padega
    const topic = await prisma.topic.findUnique({
      where: { slug: topicSlug },
      select: { id: true }
    });

    if (!topic) {
      return NextResponse.json({ bookmarked: false });
    }

    // Relying entirely on the Composite Unique Constraint for blazing fast lookups
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_topicId: { userId, topicId: topic.id }
      }
    });

    return NextResponse.json({ bookmarked: !!existingBookmark });
  } catch (error) {
    console.error("Bookmark GET Error:", error);
    return NextResponse.json({ bookmarked: false }); 
  }
}