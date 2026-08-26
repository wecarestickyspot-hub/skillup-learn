import Link from "next/link";
import { BookOpen, ArrowRight, Sparkles, Clock, Lock } from "lucide-react"; // BarChart2 removed since "Beginner" is removed

import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Singleton Prisma Import

// ✅ FIX 7 & 8: Product Consistency (Single Source of Truth)
// Note: In a real production app, move this array to `src/lib/categories.ts` 
// and import it in both Homepage and Topics page so colors/names never mismatch.
const categories = [
  { name: "HTML", color: "text-[#E96D3F]", border: "border-[#E96D3F]/30", bg: "bg-[#E96D3F]/10", badgeBg: "bg-[#E96D3F]" },
  { name: "CSS", color: "text-[#3F82BF]", border: "border-[#3F82BF]/30", bg: "bg-[#3F82BF]/10", badgeBg: "bg-[#3F82BF]" },
  { name: "JavaScript", color: "text-[#F7DF1E]", border: "border-[#F7DF1E]/30", bg: "bg-[#F7DF1E]/10", badgeBg: "bg-[#F7DF1E]" },
  { name: "Python", color: "text-[#3776AB]", border: "border-[#3776AB]/30", bg: "bg-[#3776AB]/10", badgeBg: "bg-[#3776AB]" },
  { name: "SQL", color: "text-[#00758F]", border: "border-[#00758F]/30", bg: "bg-[#00758F]/10", badgeBg: "bg-[#00758F]" },
  // Added Data Science as an example of fixing the Homepage mismatch
  { name: "Data Science", color: "text-[#9B59B6]", border: "border-[#9B59B6]/30", bg: "bg-[#9B59B6]/10", badgeBg: "bg-[#9B59B6]" },
];

export default async function PublicTopicsPage() {
  
  // ✅ FIX 3: Unnecessary fields excluded. Drastically reduces Server Memory usage.
  const topics = await prisma.topic.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
    }
  });

  // ✅ FIX 2: Server-side grouping (O(N) complexity instead of multiple filter passes)
  const topicsByCategory = new Map<string, typeof topics>();
  for (const topic of topics) {
    const list = topicsByCategory.get(topic.category) ?? [];
    list.push(topic);
    topicsByCategory.set(topic.category, list);
  }

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white px-6 py-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="mb-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#131A29] border border-[#E96D3F]/20 text-[#E96D3F] text-xs font-bold uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(233,109,63,0.15)]">
            <Sparkles className="w-3.5 h-3.5" /> SkillUp Learn Learning Hub
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Content Library</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Structured tracks, interactive coding workspaces, and real-world mastery paths.
          </p>
        </div>

        {/* Dynamic Categories & Topics Grid */}
        <div className="space-y-12">
          {categories.map((cat) => {
            // Retrieve pre-grouped topics for this category
            const catTopics = topicsByCategory.get(cat.name) || [];

            // If a category has no topics and we don't want to show empty categories, 
            // we could `if (catTopics.length === 0) return null;` 
            // But keeping the "Coming Soon" lock card as requested for visibility.

            return (
              <div key={cat.name} className="bg-[#131A29]/70 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl">
                
                {/* Category Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                  <h2 className={`text-2xl font-bold flex items-center gap-3 ${cat.color}`}>
                    <span className={`p-2.5 rounded-xl ${cat.bg} border ${cat.border}`}>
                      <BookOpen className="w-5 h-5" />
                    </span>
                    {cat.name} Track
                  </h2>
                  <span className="text-xs font-bold text-gray-400 bg-[#0B0F17] px-3 py-1.5 rounded-full border border-white/10">
                    {catTopics.length} {catTopics.length === 1 ? 'Lesson' : 'Lessons'} Available
                  </span>
                </div>

                {/* Topics Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* Real Published Topics */}
                  {catTopics.map((topic) => (
                    <Link 
                      key={topic.id} 
                      href={`/topic/${topic.slug}`}
                      className="group bg-[#0B0F17] border border-white/10 hover:border-[#E96D3F]/50 p-6 rounded-xl transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_25px_rgba(233,109,63,0.15)] relative overflow-hidden"
                    >
                      {/* Top Accent line on hover */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E96D3F] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-[#1A3A2C] text-[#3FBF7F] border border-[#3FBF7F]/20 uppercase tracking-wider flex items-center gap-1">
                            ● Published
                          </span>
                          
                          {/* ✅ FIX 4: Changed hardcoded "5 min" to a more realistic "~5 min read" */}
                          <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
                            <Clock className="w-3.5 h-3.5 text-gray-500" /> ~5 min read
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-white group-hover:text-[#E96D3F] transition-colors line-clamp-2">
                          {topic.title}
                        </h3>
                      </div>
                      
                      <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-end text-sm text-gray-400 group-hover:text-white font-medium">
                        {/* ✅ FIX 5: Removed fake "Beginner" difficulty label here */}
                        <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform text-[#E96D3F]">
                          Start <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </Link>
                  ))}

                  {/* Visual Filler / Coming Soon Cards so page never looks empty */}
                  {catTopics.length === 0 && (
                    <div className="bg-[#0B0F17]/40 border border-dashed border-white/10 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                      <div className="p-3 rounded-full bg-white/5 text-gray-500 mb-3">
                        <Lock className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-gray-300 mb-1">More {cat.name} Lessons Coming Soon</h4>
                      <p className="text-xs text-gray-500">Curriculum is currently being finalized.</p>
                    </div>
                  )}

                  {/* ✅ FIX 6: Removed the fake "Advanced Projects" card that showed up on every category */}

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}