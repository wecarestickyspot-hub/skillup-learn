"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, CheckCircle2, Loader2, Cloud 
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

// ✅ FIX 1: Import from central constants
import { CATEGORIES, type Category } from "@/lib/constants/categories";

const LANGUAGES = ["hinglish", "english", "hindi"] as const;
type Language = typeof LANGUAGES[number];

// ✅ FIX 2: Type Guards for safe runtime validation instead of `as Category`
function isCategory(value: string): value is Category {
  return CATEGORIES.includes(value as Category);
}

function isLanguage(value: string): value is Language {
  return LANGUAGES.includes(value as Language);
}

// Strict type definition for topic form data (Eliminating `any`)
type TopicFormData = {
  title: string;
  slug: string;
  category: Category;
  order: number;
  content: string;
  isPublished: boolean;
  language: Language;
  translationId: string;
};

type Props = {
  initialData: {
    id: string;
    title: string;
    slug: string;
    category: string;
    order: number;
    content: string;
    isPublished: boolean;
    language: string;
    translationId: string | null;
  };
};

export default function EditTopicClient({ initialData }: Props) {
  const router = useRouter();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // State mapped with proper fallback and runtime type validation
  const [formData, setFormData] = useState<TopicFormData>({
    title: initialData.title || "",
    slug: initialData.slug || "",
    category: isCategory(initialData.category) ? initialData.category : CATEGORIES[0],
    order: initialData.order ?? 1,
    content: initialData.content || "",
    isPublished: initialData.isPublished || false,
    language: isLanguage(initialData.language) ? initialData.language : LANGUAGES[0],
    translationId: initialData.translationId || ""
  });

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Browser refresh/close protection for unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Generic change handler for standard input elements
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setIsDirty(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async () => {
    // ✅ FIX 4: Frontend Slug Validation
    if (!formData.slug.trim()) {
      setErrorMessage("Slug is required!");
      return;
    }

    if (!formData.title.trim() || !formData.content.trim()) {
      setErrorMessage("Title and Content are required!");
      return;
    }
    
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    
    try {
      const res = await fetch(`/api/admin/content/${initialData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update topic.");
      }

      setSuccessMessage("Topic updated successfully!");
      setIsDirty(false); // ✅ Disables exit warnings upon success
      
      timeoutRef.current = setTimeout(() => {
        router.push("/admin/content");
      }, 1000);

    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong!"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-screen bg-[#0F1420] text-[#C5CCDA] flex flex-col font-sans overflow-hidden">
      
      {/* 1. TOP HEADER BAR */}
      <header className="h-16 border-b border-[#2A3347] bg-[#0F1420] flex items-center justify-between px-4 shrink-0 z-20">
        
        {/* Left: Back & Title Input */}
        <div className="flex items-center gap-4 flex-1">
          <button 
            type="button"
            onClick={() => {
              if (isDirty && !window.confirm("You have unsaved changes. Are you sure you want to leave?")) return;
              router.push("/admin/content");
            }}
            className="p-2 text-[#8A93A8] hover:text-[#4F9DDE] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <input 
            type="text" 
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter Lesson Title..." 
            className="bg-transparent border-none outline-none text-xl font-bold text-white placeholder-[#5A6478] w-full max-w-md focus:ring-0"
          />

          {/* Status Indicator */}
          <div className="flex items-center gap-1.5 text-xs font-medium ml-4">
            {isDirty ? (
              <>
                <Cloud className="w-4 h-4 text-[#F4C542]" />
                <span className="text-[#F4C542]">Unsaved changes</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#3FBF7F]" />
                <span className="text-[#3FBF7F]">Up to date</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-5 shrink-0">
          
          <select 
            name="category" 
            value={formData.category}
            onChange={handleChange}
            className="bg-transparent border border-[#2A3347] text-white text-sm rounded-lg px-3 py-1.5 outline-none hover:border-[#4F9DDE] focus:border-[#4F9DDE] transition-colors cursor-pointer"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category} className="bg-[#0F1420]">
                {category}
              </option>
            ))}
          </select>

          {/* Draft/Published Pill Toggle */}
          <button 
            type="button"
            onClick={() => {
              setIsDirty(true);
              setFormData((prev) => ({ ...prev, isPublished: !prev.isPublished }));
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors border flex items-center gap-1.5 ${
              formData.isPublished 
                ? "bg-[#1A3A2C] text-[#3FBF7F] border-[#3FBF7F]/20" 
                : "bg-[#3A3420] text-[#F4C542] border-[#F4C542]/20"
            }`}
          >
            <span className="text-[8px]">●</span> {formData.isPublished ? "Published" : "Draft"}
          </button>

          {/* ✅ FIX 16: Explicit type="button" */}
          <button 
            type="button"
            onClick={handleUpdate}
            disabled={isSubmitting}
            className="bg-[#4F9DDE] text-white px-5 py-2 rounded-lg font-bold text-sm hover:bg-[#3A85C4] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? "Updating..." : "Update Topic"}
          </button>
        </div>
      </header>

      {/* FEEDBACK NOTICES */}
      {errorMessage && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-6 py-2 text-xs text-red-400 font-medium">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="bg-green-500/10 border-b border-green-500/20 px-6 py-2 text-xs text-green-400 font-medium">
          {successMessage}
        </div>
      )}

      {/* 2. SUB-HEADER METADATA BAR */}
      <div className="bg-[#0F1420] border-b border-[#2A3347] px-6 py-2.5 flex flex-wrap items-center gap-6 shrink-0 text-xs z-10">
        <div className="flex items-center gap-2">
          <span className="text-[#5A6478] font-semibold">Slug:</span>
          <input type="text" name="slug" value={formData.slug} onChange={handleChange} className="bg-transparent border-b border-[#2A3347] text-[#C5CCDA] focus:border-[#4F9DDE] outline-none px-1" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#5A6478] font-semibold">Order:</span>
          <input 
            type="number" 
            name="order" 
            min={0}
            step={1}
            value={formData.order} 
            onChange={(e) => {
              setIsDirty(true);
              const val = e.target.value;
              setFormData((prev) => ({ ...prev, order: val === "" ? 0 : Number(val) }));
            }} 
            className="bg-transparent border-b border-[#2A3347] text-[#C5CCDA] focus:border-[#4F9DDE] outline-none px-1 w-12 text-center" 
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#5A6478] font-semibold">Lang:</span>
          <select name="language" value={formData.language} onChange={handleChange} className="bg-transparent text-[#C5CCDA] outline-none border-b border-[#2A3347] focus:border-[#4F9DDE]">
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang} className="bg-[#0F1420]">
                {lang.charAt(0).toUpperCase() + lang.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#5A6478] font-semibold">Trans. ID:</span>
          <input type="text" name="translationId" value={formData.translationId} onChange={handleChange} placeholder="Optional" className="bg-transparent border-b border-[#2A3347] text-[#C5CCDA] focus:border-[#4F9DDE] outline-none px-1" />
        </div>
      </div>

      {/* 3. SPLIT WORKSPACE */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* ✅ FIX 15: Draft Watermark Accessibility (div instead of h1) */}
        {!formData.isPublished && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0 overflow-hidden mix-blend-overlay opacity-10">
            <div aria-hidden="true" className="text-[8rem] md:text-[150px] font-black text-white -rotate-12 select-none tracking-widest">
              DRAFT
            </div>
          </div>
        )}

        {/* LEFT PANE: Markdown Editor */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#0A0E17] border-r border-[#2A3347] relative z-10 h-1/2 md:h-full">
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            className="flex-1 w-full bg-transparent p-6 text-[#C5CCDA] focus:outline-none resize-none font-mono text-sm leading-relaxed custom-scrollbar"
            placeholder="Edit your lesson content here..."
            spellCheck="false"
          />
        </div>

        {/* RIGHT PANE: Live Preview */}
        <div className="w-full md:w-1/2 bg-[#131A29] overflow-y-auto p-8 custom-scrollbar relative z-10 h-1/2 md:h-full border-t md:border-t-0 border-[#2A3347]">
          <div className="prose prose-invert max-w-none 
            prose-headings:text-[#E8ECF4] prose-headings:font-bold 
            prose-p:text-[#C5CCDA] prose-p:leading-relaxed 
            prose-strong:text-[#4F9DDE] prose-strong:font-bold
            prose-a:text-[#4F9DDE] prose-a:no-underline hover:prose-a:underline
            prose-pre:bg-[#0A0E17] prose-pre:border prose-pre:border-[#2A3347] prose-pre:rounded-xl
            prose-code:text-[#4F9DDE] prose-code:bg-[#0A0E17] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
          ">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                code({ 
                  node, 
                  inline, 
                  className, 
                  children, 
                  ...props 
                }: React.ComponentPropsWithoutRef<'code'> & { inline?: boolean; node?: unknown }) {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus as any}
                      language={match[1]}
                      PreTag="div"
                      className="!bg-transparent !m-0 !p-2 text-sm"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  )
                }
              }}
            >
              {formData.content}
            </ReactMarkdown>
          </div>
        </div>

      </div>
    </div>
  );
}