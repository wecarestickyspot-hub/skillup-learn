import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // ✅ Named export used
import { requireSuperAdmin } from "@/lib/auth"; // ✅ Centralized auth used
import { blogSchema } from "@/lib/validations/blog";

// GET: Fetch blogs (Public can see published, Admin can see all)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeDrafts = searchParams.get("includeDrafts") === "true";

    let whereClause = {};

    // Agar drafts chahiye, toh strict Admin check karo
    if (includeDrafts) {
      const session = await requireSuperAdmin();
      
      if (!session) {
        return NextResponse.json({ error: "Forbidden: Unauthorized access to drafts" }, { status: 403 });
      }
    } else {
      // Public users ke liye sirf published blogs
      whereClause = { isPublished: true };
    }

    const posts = await prisma.blogPost.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error("GET Blogs Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Create a new blog draft (STRICTLY ADMIN ONLY)
export async function POST(req: Request) {
  try {
    // ✅ Centralized auth used
    const session = await requireSuperAdmin();

    if (!session) {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const body = await req.json();
    
    // ✅ Direct safeParse used (dangerous fields already handled in schema)
    const result = blogSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { 
          error: "Validation Error", 
          details: result.error.flatten() 
        }, 
        { status: 400 }
      );
    }

    // ✅ Proper 409 response for duplicate slugs
    const existingBlog = await prisma.blogPost.findUnique({
      where: { slug: result.data.slug }
    });

    if (existingBlog) {
      return NextResponse.json(
        { error: "Conflict: A blog post with this URL slug already exists." },
        { status: 409 }
      );
    }

    const newPost = await prisma.blogPost.create({
      data: {
        ...result.data,
        // ✅ Server explicitly sets sensitive fields, ignoring any client injection
        isPublished: false,
        isAiDraft: false,
        authorName: session.user?.name || "SRS Tech Team",
      },
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error: any) {
    console.error("POST Blog Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}