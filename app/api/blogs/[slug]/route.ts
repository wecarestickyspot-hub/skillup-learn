import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth"; 
import { blogSchema } from "@/lib/validations/blog";

// GET: Fetch a single blog by slug
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const post = await prisma.blogPost.findUnique({
      where: { slug },
    });

    if (!post) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Agar post draft hai, toh sirf admin dekh sakta hai
    if (!post.isPublished) {
      const session = await requireSuperAdmin();
      if (!session) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("GET Blog Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT: Edit/Update a blog content (STRICTLY ADMIN ONLY)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireSuperAdmin();
    
    if (!session) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { slug } = await params;
    
    // ⚠️ Safe JSON Parsing
    let body;
    try {
      body = await req.json();
    } catch (e) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    // 🟠 safeParse for better validation handling
    const result = blogSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: result.error.flatten(),
        },
        { status: 400 }
      );
    }

    // ⚠️ Handle Duplicate Slug Check during update
    if (result.data.slug !== slug) {
      const existingSlug = await prisma.blogPost.findUnique({
        where: { slug: result.data.slug },
      });

      if (existingSlug) {
        return NextResponse.json(
          { error: "Conflict: A blog post with this new URL slug already exists." },
          { status: 409 }
        );
      }
    }

    const updatedPost = await prisma.blogPost.update({
      where: { slug },
      // Schema explicitly safe hai, so we can pass data directly
      data: result.data,
    });

    return NextResponse.json(updatedPost);
  } catch (error: any) {
    // Handling Prisma specific error if record is not found during update
    if (error.code === 'P2025') {
      return NextResponse.json({ error: "Blog not found to update" }, { status: 404 });
    }
    console.error("PUT Blog Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE: Remove a blog (STRICTLY ADMIN ONLY)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireSuperAdmin();
    
    if (!session) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { slug } = await params;

    // ⚠️ Proper 404 check before deletion
    const existingPost = await prisma.blogPost.findUnique({
      where: { slug },
    });

    if (!existingPost) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    await prisma.blogPost.delete({
      where: { slug },
    });

    return NextResponse.json({ message: "Blog deleted successfully" });
  } catch (error) {
    console.error("DELETE Blog Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}