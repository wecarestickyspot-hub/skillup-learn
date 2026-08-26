import { redirect } from "next/navigation";
import Link from "next/link";
import { Bookmark as BookmarkIcon, BookOpen } from "lucide-react";

import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Singleton Prisma import
import { requireSession } from "@/lib/auth"; // ✅ FIX 2: Centralized authentication

export default async function BookmarksPage() {
  // ✅ FIX 2 & 12: Simplified auth with direct extraction of standard Session object
  const session = await requireSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // ✅ FIX 3, 4, 15: Removed unnecessary User lookup. 
  // Isolated to direct Bookmark query using strict UserID and selecting only required fields.
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    include: {
      topic: {
        select: {
          title: true,
          slug: true,
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">

      {/* Header Section */}
      <div className="flex items-center gap-4 mb-10">
        <div className="p-4 bg-bg-surface rounded-2xl border border-glassBorder shadow-[0_0_20px_rgba(255,107,157,0.2)]">
          <BookmarkIcon className="w-8 h-8 text-primaryNeon fill-primaryNeon" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary">My Bookmarks</h1>
          <p className="text-text-muted mt-1">Aapke saved topics aur notes ki personal library.</p>
        </div>
      </div>

      {/* Main Content Area */}
      {bookmarks.length === 0 ? (
        <div className="glass-card p-12 text-center text-text-muted">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold text-text-primary mb-2">Aapne kuch Save nahi kiya</h3>
          <p>Topics padhte waqt 'Save' button par click karein taaki wo yahan dikhein.</p>
          <Link
            href="/topics"
            className="inline-block mt-6 px-6 py-3 bg-bg-surface border border-glassBorder text-text-primary font-bold rounded-lg hover:border-primaryNeon transition-colors"
          >
            Explore Topics
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookmarks.map((bookmark) => (
            // ✅ FIX 7: Corrected dynamic route structure (/topic/[slug])
            <Link key={bookmark.id} href={`/topic/${bookmark.topic.slug}`}>
              <div className="glass-card p-6 hover:border-primaryNeon/50 transition-colors cursor-pointer group h-full">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-text-primary group-hover:text-primaryNeon transition-colors leading-tight">
                    {bookmark.topic.title}
                  </h3>
                  <BookmarkIcon className="w-5 h-5 text-primaryNeon fill-primaryNeon shrink-0 ml-4" />
                </div>
                <p className="text-sm text-text-muted font-mono">
                  Saved on:{" "}
                  {/* ✅ FIX 8: Consistent, localized date formatting to prevent hydration/UTC mismatches */}
                  {new Date(bookmark.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}