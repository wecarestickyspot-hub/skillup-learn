import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { z } from "zod";

// Zod Schema for content validation
const updateContentSchema = z.object({
  title: z.string().trim().min(3).max(200),
  content: z.string().min(1),
  category: z.string().min(1).max(50),
  isPublished: z.boolean(),
});

// DELETE Method (Admin Content)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Check if content/topic exists before deleting
    const existingContent = await prisma.topic.findUnique({
      where: { id },
    });

    if (!existingContent) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    await prisma.topic.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Content deleted successfully" }, { status: 200 });

  } catch (error) {
    console.error("Admin Content Delete Error:", error);
    return NextResponse.json({ error: "Failed to delete content" }, { status: 500 });
  }
}

// UPDATE (PUT) Method (Admin Content)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSuperAdmin();
    if (!session) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const body = await req.json();
    const result = updateContentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid request data",
          details: result.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { title, content, category, isPublished } = result.data;

    const existingContent = await prisma.topic.findUnique({
      where: { id },
    });

    if (!existingContent) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    const updatedContent = await prisma.topic.update({
      where: { id },
      data: {
        title,
        content,
        category,
        isPublished,
      },
    });

    return NextResponse.json({
      message: "Content updated successfully",
      content: {
        id: updatedContent.id,
        slug: updatedContent.slug,
        title: updatedContent.title,
        category: updatedContent.category,
        isPublished: updatedContent.isPublished,
        updatedAt: updatedContent.updatedAt,
      },
    }, { status: 200 });

  } catch (error) {
    console.error("Admin Content Update Error:", error);
    return NextResponse.json({ error: "Failed to update content" }, { status: 500 });
  }
}