import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { ChevronRight, Award, Languages, Terminal } from "lucide-react"; 

import { prisma } from "@/lib/prisma"; // ✅ FIX 4: Singleton Prisma Import
import LiveEditor from "@/components/LiveEditor";
import BookmarkButton from "@/components/BookmarkButton";
import SmartQuiz from "@/components/SmartQuiz";
import CompleteButton from "@/components/CompleteButton"; 
import ScrollToTopButton from "@/components/ScrollToTopButton";

// Bhasha ke naam aur unke flags
const languageNames: Record<string, string> = {
  "hinglish": "🇮🇳 Hinglish",
  "english": "🇬🇧 English",
  "hindi": "🇮🇳 Hindi"
};

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  // 1. Current Topic Fetch karo
  const topic = await prisma.topic.findUnique({
    where: { slug: slug, isPublished: true },
    include: {
      questions: {
        where: { isPublished: true },
        orderBy: { createdAt: "asc" }
      }
    }
  });

  if (!topic) return notFound();

  // 2. Saare topics fetch karo (Sidebar ke liye)
  // ✅ FIX 5: DB Optimization - Select only required fields
  const allCategoryTopics = await prisma.topic.findMany({
    where: { category: topic.category, isPublished: true },
    orderBy: { order: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
    }
  });

  // 3. Next Topic logic
  const currentIndex = allCategoryTopics.findIndex(t => t.slug === slug);
  const nextTopic = currentIndex !== -1 && currentIndex < allCategoryTopics.length - 1 
    ? allCategoryTopics[currentIndex + 1] 
    : null;

  // 4. Agar is topic ka koi translationId hai, toh iske baaki versions dhoondho
  let availableTranslations: { slug: string, language: string }[] = [];
  if (topic.translationId) {
    availableTranslations = await prisma.topic.findMany({
      where: {
        translationId: topic.translationId,
        isPublished: true,
      },
      select: { slug: true, language: true }
    });
  }

  // Styling
  const isHtml = topic.category.toLowerCase() === "html";
  const accentColor = isHtml ? "#E96D3F" : "#4F9DDE";

  // Code Block match for Interactive Editor
  const htmlMatch = topic.content.match(/```html\n([\s\S]*?)```/);
  const editorCode = htmlMatch ? htmlMatch[1] : `<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { font-family: sans-serif; padding: 20px; background: #0B0F17; color: #fff; }\n    h1 { color: #E96D3F; }\n  </style>\n</head>\n<body>\n  <div id="app">\n    <h1>${topic.title}</h1>\n    <p>Practice here...</p>\n  </div>\n</body>\n</html>`;

  // ✅ FIX 1: Secure Quiz Questions - Stripped 'correctAnswer' and 'explanation'
  const quizQuestions = topic.questions.map((q) => ({
    id: q.id,
    question: q.question,
    options: JSON.parse(q.options),
    difficulty: q.difficulty,
  }));

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white flex">
      
      {/* LEFT SIDEBAR */}
      <aside className="w-80 border-r border-white/10 bg-[#131A29]/70 backdrop-blur-md hidden lg:flex flex-col sticky top-0 h-screen overflow-y-auto custom-scrollbar">
        <div className="p-6 border-b border-white/10">
          <span 
            className="text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-2"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor, border: `1px solid ${accentColor}30` }}
          >
            {topic.category} Track
          </span>
          <h2 className="text-lg font-bold text-white mt-1">Lessons Directory</h2>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5">
          {allCategoryTopics.map((t) => {
            const isActive = t.slug === slug;
            return (
              <Link
                key={t.id}
                href={`/topic/${t.slug}`}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? "font-bold shadow-lg" 
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
                style={isActive ? { backgroundColor: accentColor, color: "#0B0F17" } : {}}
              >
                <span className="truncate">{t.title}</span>
                <ChevronRight className={`w-4 h-4 shrink-0 ml-2 ${isActive ? "text-[#0B0F17]" : "text-gray-500"}`} />
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-4xl mx-auto px-6 lg:px-12 py-12 overflow-y-auto custom-scrollbar">
        
        {/* Header Section */}
        <div className="mb-10 flex flex-col md:flex-row md:justify-between md:items-start gap-6 border-b border-white/10 pb-8">
          <div>
            <span 
              className="text-xs font-extrabold uppercase tracking-widest mb-3 inline-block"
              style={{ color: accentColor }}
            >
              {topic.category} LESSON
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white mb-3 tracking-tight">
              {topic.title}
            </h1>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            {/* MULTI-LANGUAGE SWITCHER */}
            {availableTranslations.length > 1 && (
              <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-2 bg-[#131A29] border border-white/10 rounded-xl text-sm font-medium text-gray-300 hover:text-white hover:border-white/20 transition-all">
                  <Languages className="w-4 h-4 text-emerald-400" />
                  {languageNames[topic.language] || "Language"}
                </button>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-40 bg-[#131A29] border border-white/10 rounded-xl shadow-2xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  {availableTranslations.map((trans) => (
                    <Link 
                      key={trans.slug} 
                      href={`/topic/${trans.slug}`}
                      className={`block px-4 py-2.5 text-sm transition-colors ${
                        trans.slug === topic.slug 
                          ? "bg-emerald-500/10 text-emerald-400 font-bold border-l-2 border-emerald-400" 
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {languageNames[trans.language] || trans.language}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <BookmarkButton topicSlug={topic.slug} />
          </div>
        </div>

        {/* Markdown Content */}
        <div className="prose prose-invert prose-lg max-w-none text-gray-300 mb-12 leading-relaxed">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
              code({node, inline, className, children, ...props}: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={vscDarkPlus as any}
                    language={match[1]}
                    PreTag="div"
                    className="rounded-xl border border-white/10 !bg-[#131A29] !m-0 !p-4 text-sm shadow-inner"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className="bg-[#131A29] text-[#E96D3F] px-2 py-0.5 rounded text-sm font-mono border border-white/10" {...props}>
                    {children}
                  </code>
                )
              }
            }}
          >
            {topic.content}
          </ReactMarkdown>
        </div>

        {/* ✅ FIX 3: LiveEditor integration (Currently scoped to HTML lessons based on original logic) */}
        {isHtml && (
          <div className="mt-12 border-t border-white/10 pt-12">
             <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Terminal className="w-6 h-6 text-[#E96D3F]" /> Live Practice
             </h3>
             <LiveEditor code={editorCode} />
          </div>
        )}

        {/* ✅ FIX 2: SmartQuiz Render (Only loads if there are active questions for this topic) */}
        {quizQuestions.length > 0 && (
          <div className="mt-12 border-t border-white/10 pt-12">
            <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-400" /> Knowledge Check
            </h3>
            <p className="text-gray-400 text-sm mb-6">Test your understanding of {topic.title} to earn XP.</p>
            
            <SmartQuiz 
              topicId={topic.id} 
              questions={quizQuestions} 
            />
          </div>
        )}

        {/* CompleteButton used for XP & Navigation */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-8 pb-12 gap-4">
          <Link href="/topics" className="text-gray-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2">
            ← Back to Library
          </Link>
          
          <CompleteButton 
            category={topic.category}
            topicSlug={topic.slug}
            nextTopicSlug={nextTopic?.slug || null}
            nextTopicTitle={nextTopic?.title}
            accentColor={accentColor}
          />
        </div>
{/* 🚀 Har page par floating scroll buttons dikhenge */}
          <ScrollToTopButton />
      </main>
    </div>
  );
}