import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth"; // ✅ FIX 1: Centralized Secure Auth Import
import { prisma } from "@/lib/prisma"; // Singleton Prisma import for better performance

export async function POST(req: NextRequest) {
  try {
    // ✅ FIX 2: Security Check using our new architecture (Allows SUPER_ADMIN and EDITOR)
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    // 2. Frontend se data receive karein
    const body = await req.json();
    const { 
      title, 
      slug, 
      category, 
      order, 
      // description, <-- ❌ FIX 3: Removed because it does not exist in your Prisma Topic schema
      content, 
      isPublished, 
      language, 
      translationId 
    } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and Content are required" }, { status: 400 });
    }

    // 3. Title se URL (Slug) generate karein
    let finalSlug = slug;
    if (!finalSlug) {
      const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    // 4. Database me save karein
    const newTopic = await prisma.topic.create({
      data: {
        title,
        slug: finalSlug,
        // description: description || "", <-- ❌ FIX 3: Removed to fix the TS2353 error
        content,
        category,
        isPublished: Boolean(isPublished),
        order: Number(order) || 0,
        language: language || "hinglish",
        translationId: translationId || null,
      }
    });

    // 5. Broadcast Notification logic
    // Sirf tabhi notify karein jab lesson immediately Publish ho raha ho
    if (newTopic.isPublished) {
      try {
        // Fetch all users to notify them
        const allUsers = await prisma.user.findMany({ select: { id: true } });
        
        if (allUsers.length > 0) {
          const notificationsToInsert = allUsers.map(user => ({
            userId: user.id,
            type: "NEW_LESSON" as const, // Enum match karna zaroori hai
            title: "New Lesson Unlocked! 📚",
            message: `Humne naya lesson add kiya hai: ${newTopic.title}. Abhi padhna shuru karein!`,
            link: `/topic/${newTopic.slug}`,
          }));

          await prisma.notification.createMany({
            data: notificationsToInsert
          });
          console.log(`Successfully broadcasted new lesson notification to ${allUsers.length} users.`);
        }
      } catch (notifError) {
        // Notification fail ho jaye toh topic save break nahi hona chahiye
        console.error("Failed to send broadcast notifications:", notifError);
      }
    }

    return NextResponse.json({ message: "Topic created successfully", topic: newTopic }, { status: 201 });

  } catch (error) {
    console.error("Content Save Error:", error);
    return NextResponse.json({ error: "Failed to save topic" }, { status: 500 });
  }
}