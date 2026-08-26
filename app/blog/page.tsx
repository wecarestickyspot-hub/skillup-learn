import Link from "next/link";
import Image from "next/image";
import type { ElementType } from "react";
import { prisma } from "@/lib/prisma";
import { Clock, LineChart, Database, ShieldAlert, Briefcase, FileText } from "lucide-react";

// UI Presentation Config (Separate from logical categories)
const CATEGORY_CONFIG: Record<string, { color: string; bg: string; icon: ElementType }> = {
  "Data Science": { color: "text-[#B57BEE]", bg: "bg-[#B57BEE]/10 border-[#B57BEE]/30", icon: LineChart },
  "Database": { color: "text-[#00758F]", bg: "bg-[#00758F]/10 border-[#00758F]/30", icon: Database },
  "Cybersecurity": { color: "text-[#E85D5D]", bg: "bg-[#E85D5D]/10 border-[#E85D5D]/30", icon: ShieldAlert },
  "Career Tips": { color: "text-[#4F9DDE]", bg: "bg-[#4F9DDE]/10 border-[#4F9DDE]/30", icon: Briefcase },
  "Web Dev": { color: "text-[#4F9DDE]", bg: "bg-[#4F9DDE]/10 border-[#4F9DDE]/30", icon: Briefcase },
  // Dedicated fallback for unknown categories
  "General": { color: "text-gray-400", bg: "bg-gray-400/10 border-gray-400/30", icon: FileText },
};

// Safe reading time calculation
const calculateReadingTime = (content: string) => {
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
};

// Enhanced SEO Metadata
export const metadata = {
  title: "Tech Blog | SkillUp Learn",
  description:
    "Learn Data Science, SQL, Web Development, Cybersecurity and career skills through practical tutorials and guides.",
  alternates: {
    canonical: "/blog",
  },
};

export default async function BlogListingPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#0B0F17] text-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Our <span className="text-[#4F9DDE]">Tech Blog</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Practical insights, tutorials, and career advice for modern developers.
          </p>
        </div>

        {/* Empty State vs Grid Render */}
        {posts.length === 0 ? (
          <div className="text-center py-20 bg-[#131A29]/50 rounded-3xl border border-white/5">
            <h2 className="text-xl font-bold text-white">
              No articles published yet
            </h2>
            <p className="text-gray-400 mt-2">
              New practical tutorials are coming soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => {
              // Graceful fallback to "General" if category doesn't match config
              const config = CATEGORY_CONFIG[post.category] || CATEGORY_CONFIG["General"];
              const Icon = config.icon;
              
              return (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group flex flex-col bg-[#131A29]/70 rounded-2xl border border-white/5 overflow-hidden hover:border-white/20 transition-all hover:-translate-y-1">
                  
                  {/* Cover Image Area */}
                  <div className="h-48 w-full bg-[#1A2235] relative overflow-hidden">
                    {post.coverImage ? (
                      <Image 
                        src={post.coverImage} 
                        alt={post.title} 
                        fill
                        className="object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#0B0F17] to-[#131A29] flex items-center justify-center">
                         <Icon className={`w-16 h-16 ${config.color} opacity-20`} />
                      </div>
                    )}
                    
                    {/* Category Badge */}
                    <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-lg border flex items-center gap-2 backdrop-blur-md ${config.bg}`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <span className={`text-xs font-bold ${config.color}`}>{post.category}</span>
                    </div>
                  </div>

                  {/* Card Content Area */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-bold text-[#E8ECF4] mb-3 group-hover:text-[#4F9DDE] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-[#8A93A8] text-sm leading-relaxed mb-6 line-clamp-3">
                      {post.excerpt}
                    </p>
                    
                    {/* Meta Footer */}
                    <div className="mt-auto flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-white/5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {calculateReadingTime(post.content)}
                      </span>
                      {/* Note: Can replace createdAt with publishedAt in the future */}
                      <time dateTime={post.createdAt.toISOString()}>
                        {new Date(post.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </time>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}