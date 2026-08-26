import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // 1. Extract and sanitize the search query
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";

    // Optimization: Don't hit the database for very short queries
    if (query.length < 2) {
      return NextResponse.json({ results: [] }, { status: 200 });
    }

    const MAX_RESULTS_PER_TYPE = 5; // Prevent massive payload transfers

    // ⚠️ IMPORTANT DATABASE NOTE:
    // If you are using PostgreSQL/MySQL, uncomment `mode: "insensitive"` to make search case-insensitive.
    // If you are using SQLite, leave it commented out (SQLite is case-insensitive by default and throws an error if you use `mode`).
    
    // 2. Query Topics
    const topics = await prisma.topic.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: query /*, mode: "insensitive" */ } },
          { category: { contains: query /*, mode: "insensitive" */ } },
          { content: { contains: query /*, mode: "insensitive" */ } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
      },
      take: MAX_RESULTS_PER_TYPE,
    });

    // 3. Query Blogs (Wrapped in try-catch to prevent crash if Blog model doesn't exist yet)
    let blogs: any[] = [];
    try {
      // @ts-ignore - Assuming you have or will have a 'blog' model in schema.prisma
      if (prisma.blog) {
        // @ts-ignore
        blogs = await prisma.blog.findMany({
          where: {
            isPublished: true,
            OR: [
              { title: { contains: query /*, mode: "insensitive" */ } },
              { content: { contains: query /*, mode: "insensitive" */ } },
            ],
          },
          select: {
            id: true,
            title: true,
            slug: true,
            category: true,
          },
          take: MAX_RESULTS_PER_TYPE,
        });
      }
    } catch (e) {
      console.warn("Blog search skipped: Ensure 'Blog' model exists in schema.prisma.");
    }

    // 4. Format the Data to EXACTLY match the Frontend Interface requirements
    const formattedTopics = topics.map((t) => ({
      id: t.id,
      title: t.title,
      slug: t.slug,
      category: t.category || "General",
      type: "TOPIC" as const, // Strict literal type to match Frontend
    }));

    const formattedBlogs = blogs.map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      category: b.category || "Article",
      type: "BLOG" as const, // Strict literal type to match Frontend
    }));

    // 5. Combine and return results
    const results = [...formattedTopics, ...formattedBlogs];

    return NextResponse.json({ results }, { status: 200 });

  } catch (error) {
    console.error("Global Search API Error:", error);
    return NextResponse.json(
      { error: "Internal server error during search." },
      { status: 500 }
    );
  }
}