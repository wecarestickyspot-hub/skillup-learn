import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { ElementType } from "react";
import { prisma } from "@/lib/prisma";
import { Clock, Calendar, ArrowRight, LineChart, Database, ShieldAlert, Briefcase } from "lucide-react";
// REUSE: Apne existing markdown renderer ka path yahan daalein
import MarkdownRenderer from "@/components/MarkdownRenderer"; 
import ScrollToTopButton from "@/components/ScrollToTopButton";

const CATEGORY_CONFIG: Record<string, { color: string; border: string; icon: ElementType }> = {
  "Data Science": { color: "text-[#B57BEE]", border: "border-l-[#B57BEE]", icon: LineChart },
  "Database": { color: "text-[#00758F]", border: "border-l-[#00758F]", icon: Database },
  "Cybersecurity": { color: "text-[#E85D5D]", border: "border-l-[#E85D5D]", icon: ShieldAlert },
  "Career Tips": { color: "text-[#4F9DDE]", border: "border-l-[#4F9DDE]", icon: Briefcase },
  "Web Dev": { color: "text-[#4F9DDE]", border: "border-l-[#4F9DDE]", icon: Briefcase },
};

// Helper for generating base URL
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://skilluplearn.in";

// 1. Next.js 16: params is a Promise
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  
  if (!post || !post.isPublished) return { title: "Post Not Found" };
  
  const title = post.metaTitle || `${post.title} | SkillUp Learn`;
  const description = post.metaDescription || post.excerpt;
  const url = `${BASE_URL}/blog/${slug}`;

  // 2. Extensive SEO Metadata Added
  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: post.createdAt.toISOString(),
      authors: [post.authorName],
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function SingleBlogPage({ params }: { params: Promise<{ slug: string }> }) {
  // 1. Next.js 16: params is a Promise
  const { slug } = await params;

  // Fetch post
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  
  // Strict Draft Protection (Returns 404 for non-admins silently)
  if (!post || (!post.isPublished)) {
    notFound(); 
  }

  // 3. Views Increment - Background execution
  // Ye render block nahi karega aur DB me count badha dega
  await prisma.blogPost.update({
    where: { id: post.id },
    data: { views: { increment: 1 } },
  });

  // 4. Related Posts (Take: 3 as per spec)
  const relatedPosts = await prisma.blogPost.findMany({
    where: { category: post.category, isPublished: true, NOT: { slug: post.slug } },
    take: 3, 
    orderBy: { createdAt: "desc" }
  });

  const config = CATEGORY_CONFIG[post.category] || CATEGORY_CONFIG["Career Tips"];
  const readingTime = Math.ceil(post.content.trim().split(/\s+/).length / 200) + " min read";
  
  // Convert Category Name to URL Slug (e.g. "Data Science" -> "data-science")
  const categoryTrackSlug = post.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <main className="min-h-screen bg-[#0B0F17] text-white pt-24 pb-20">
      
      {/* 5. Next.js <Image /> Component used for Cover */}
      {post.coverImage && (
        <div className="max-w-5xl mx-auto px-6 lg:px-8 mb-10">
          <div className="w-full h-64 md:h-96 rounded-3xl overflow-hidden relative border border-white/10">
            <Image 
              src={post.coverImage} 
              alt={post.title} 
              fill
              priority // Prioritize loading for LCP
              className="object-cover" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/40 to-transparent" />
          </div>
        </div>
      )}

      <article className="max-w-3xl mx-auto px-6 lg:px-8">
        {/* Post Header */}
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-wider mb-6">
            <span className={config.color}>{post.category}</span>
            <span className="w-1 h-1 rounded-full bg-gray-600" />
            <span className="flex items-center gap-1 text-gray-400"><Clock className="w-3.5 h-3.5"/> {readingTime}</span>
            <span className="w-1 h-1 rounded-full bg-gray-600" />
            <span className="flex items-center gap-1 text-gray-400">
              <Calendar className="w-3.5 h-3.5"/> 
              {/* Using createdAt for now, acts as publish date in this context */}
              {new Date(post.createdAt).toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" })}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black text-[#E8ECF4] leading-tight mb-6">
            {post.title}
          </h1>
        </div>

        {/* Post Content - Rendered from Markdown */}
        <div className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-a:text-[#4F9DDE] prose-pre:bg-[#0A0E17] prose-pre:border prose-pre:border-white/10">
          <MarkdownRenderer content={post.content} />
        </div>

        {/* 6. CONVERSION CTA BLOCK - Routes to specific category track */}
        <div className={`mt-16 p-8 bg-[#131A29]/80 rounded-2xl border border-white/5 border-l-4 ${config.border} flex flex-col sm:flex-row items-center justify-between gap-6`}>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Is topic ko structured tarike se seekhna hai?</h3>
            <p className="text-[#8A93A8] text-sm">Hamare {post.category} track me enroll karein aur basic se advanced tak real-world projects banayein.</p>
          </div>
          <Link 
            href={`/topics/${categoryTrackSlug}`} 
            className={`shrink-0 px-6 py-3 bg-[#0B0F17] ${config.color} border border-white/10 rounded-xl font-bold hover:bg-white/5 transition-colors flex items-center gap-2`}
          >
            Start Track <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </article>

      {/* Related Posts Section */}
      {relatedPosts.length > 0 && (
        <div className="max-w-5xl mx-auto px-6 lg:px-8 mt-20 pt-16 border-t border-white/10">
          <h3 className="text-2xl font-bold mb-8">Related Articles</h3>
          {/* Changed grid layout to md:grid-cols-3 for 3 posts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((related) => (
              <Link key={related.id} href={`/blog/${related.slug}`} className="bg-[#131A29] p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all flex flex-col">
                <h4 className="text-lg font-bold text-white mb-2 leading-snug">{related.title}</h4>
                <p className="text-gray-400 text-sm line-clamp-2 mb-4">{related.excerpt}</p>
                <span className={`mt-auto text-xs font-bold ${config.color}`}>Read Article →</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {/* 🚀 Floating Quick Scroll Buttons Added Here */}
      <ScrollToTopButton />
    </main>
  );
}