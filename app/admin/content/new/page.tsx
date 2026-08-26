"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { ArrowLeft, Save, Eye, Code, LayoutTemplate, Bold, Italic, Heading, Image as ImageIcon, Link as LinkIcon, List, Languages } from "lucide-react";

// Category-specific templates
const templates: Record<string, string> = {
  "HTML": "# Introduction to HTML\n\nWrite your HTML concepts here.\n\n```html\n<!DOCTYPE html>\n<html>\n<head>\n  <title>Document</title>\n</head>\n<body>\n  <h1>Hello World!</h1>\n</body>\n</html>\n```",
  "CSS": "# Introduction to CSS\n\nExplain styling concepts here.\n\n```css\nbody {\n  background-color: #0B0F17;\n  color: white;\n}\n```",
  "JavaScript": "# JavaScript Basics\n\nExplain JS logic here.\n\n```javascript\nfunction greet(name) {\n  console.log('Hello, ' + name + '!');\n}\ngreet('World');\n```",
  "Python": "# Python Fundamentals\n\nExplain Python concepts here.\n\n```python\ndef greet(name):\n    print(f'Hello, {name}!')\n\ngreet('World')\n```",
  "SQL": "# Database Queries\n\nExplain SQL commands here.\n\n```sql\nSELECT * FROM users \nWHERE role = 'STUDENT'\nORDER BY createdAt DESC;\n```",
};

export default function NewTopicEditor() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [isContentTouched, setIsContentTouched] = useState(false);

  // Form State Updated with New Fields
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: "HTML",
    order: 1, // Added Order
    description: "", // Added Description
    content: templates["HTML"],
    isPublished: false,
    language: "hinglish", // Added Language
    translationId: "" // Added Translation ID
  });

  // Auto-generate Slug from Title
  useEffect(() => {
    if (!formData.title) return;
    const autoSlug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    
    setFormData(prev => ({ ...prev, slug: autoSlug }));
  }, [formData.title]);

  // Auto-switch template when category changes (only if untouched)
  useEffect(() => {
    if (!isContentTouched) {
      setFormData(prev => ({ ...prev, content: templates[prev.category] || templates["HTML"] }));
    }
  }, [formData.category, isContentTouched]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setIsContentTouched(true);
    setFormData({ ...formData, content: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.content) {
      alert("Title and Content are required!");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        alert(formData.isPublished ? "Topic Published Successfully!" : "Saved as Draft!");
        router.push("/admin/content");
      } else {
        alert(data.error || "Failed to save topic.");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white flex flex-col">
      
      {/* HEADER */}
      <header className="px-6 py-4 border-b border-white/10 bg-[#131A29]/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link href="/admin/content" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Create New Lesson</h1>
            <p className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Auto-saving enabled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="text-sm font-medium text-gray-400 hover:text-white underline decoration-white/20 underline-offset-4 transition-colors">
            Version History
          </button>
          
          {/* DYNAMIC ACTION BUTTON */}
          <button 
            onClick={handleSave}
            disabled={isSubmitting}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              formData.isPublished 
                ? "bg-[#4F9DDE] text-[#0B0F17] hover:shadow-[0_0_20px_rgba(79,157,222,0.4)]" 
                : "bg-transparent border-2 border-white/20 text-white hover:border-white/40 hover:bg-white/5"
            }`}
          >
            <Save className="w-4 h-4" /> 
            {isSubmitting ? "Saving..." : (formData.isPublished ? "Publish Lesson" : "Save Draft")}
          </button>
        </div>
      </header>

      {/* MAIN EDITOR AREA */}
      <div className="flex-1 p-6 md:p-8 max-w-full mx-auto w-full grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* LEFT SETTINGS PANEL (Cols: 3) */}
        <div className="xl:col-span-3 space-y-6">
          
          {/* Metadata Widget */}
          <div className="bg-[#131A29] p-5 rounded-2xl border border-white/10 shadow-xl">
            <h3 className="font-bold text-gray-300 mb-5 flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-[#4F9DDE]" /> Lesson Metadata
            </h3>
            
            <div className="space-y-5">
              {/* STATUS TOGGLE */}
              <div className="p-4 rounded-xl border border-white/10 bg-[#0B0F17]">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Publish Status</label>
                <div className="flex bg-[#131A29] rounded-lg p-1 border border-white/5">
                  <button 
                    onClick={() => setFormData({...formData, isPublished: false})}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${!formData.isPublished ? "bg-white/10 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    Draft
                  </button>
                  <button 
                    onClick={() => setFormData({...formData, isPublished: true})}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${formData.isPublished ? "bg-[#4F9DDE] text-[#0B0F17] shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    Published
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm focus:border-[#4F9DDE] outline-none text-white transition-colors"
                  >
                    <option value="HTML">HTML</option>
                    <option value="CSS">CSS</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="Python">Python</option>
                    <option value="SQL">SQL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Order No.</label>
                  <input 
                    type="number" 
                    value={formData.order}
                    onChange={(e) => setFormData({...formData, order: Number(e.target.value)})}
                    className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm focus:border-[#4F9DDE] outline-none text-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. HTML Basics"
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm focus:border-[#4F9DDE] outline-none text-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">URL Slug</label>
                <input 
                  type="text" 
                  value={formData.slug}
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm focus:border-[#4F9DDE] outline-none text-gray-400 transition-colors"
                />
                <p className="text-[10px] text-gray-600 mt-1.5">Path: /topic/{formData.slug || '...'}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Short Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="A brief summary of the lesson..."
                  rows={2}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm focus:border-[#4F9DDE] outline-none text-white transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          {/* Translation Widget */}
          <div className="bg-[#131A29] p-5 rounded-2xl border border-emerald-500/20 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
            <h3 className="font-bold text-white mb-4 flex items-center gap-2 relative z-10">
              <Languages className="w-4 h-4 text-emerald-400" /> Translation Variant
            </h3>
            
            <div className="space-y-4 relative z-10">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Content Language</label>
                <select 
                  value={formData.language}
                  onChange={(e) => setFormData({...formData, language: e.target.value})}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm text-white"
                >
                  <option value="hinglish">🇮🇳 Hinglish (Default)</option>
                  <option value="english">🇬🇧 Pure English</option>
                  <option value="hindi">🇮🇳 Pure Hindi</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 flex items-center gap-1">
                  <LinkIcon className="w-3 h-3" /> Group ID
                </label>
                <p className="text-[10px] text-gray-500 mb-2">Leave blank if standalone. Link translations using same ID.</p>
                <input 
                  type="text" 
                  value={formData.translationId}
                  onChange={(e) => setFormData({...formData, translationId: e.target.value})}
                  placeholder="e.g. html-intro-1" 
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-3 text-sm text-white" 
                />
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT EDITOR PANEL (Cols: 9) */}
        <div className="xl:col-span-9 flex flex-col bg-[#131A29] rounded-2xl border border-white/10 shadow-xl overflow-hidden min-h-[700px]">
          
          {/* Tabs */}
          <div className="flex items-center border-b border-white/10 bg-[#0B0F17]/50 px-2 pt-2">
            <button 
              onClick={() => setActiveTab("write")}
              className={`px-6 py-3 text-sm font-bold flex items-center justify-center gap-2 rounded-t-lg transition-colors ${activeTab === "write" ? "text-[#4F9DDE] bg-[#131A29] border border-b-0 border-white/10" : "text-gray-500 hover:text-gray-300"}`}
            >
              <Code className="w-4 h-4" /> Write (Markdown)
            </button>
            <button 
              onClick={() => setActiveTab("preview")}
              className={`px-6 py-3 text-sm font-bold flex items-center justify-center gap-2 rounded-t-lg transition-colors ${activeTab === "preview" ? "text-[#4F9DDE] bg-[#131A29] border border-b-0 border-white/10" : "text-gray-500 hover:text-gray-300"}`}
            >
              <Eye className="w-4 h-4" /> Live Preview
            </button>
          </div>

          {/* EDITOR / PREVIEW AREA */}
          <div className="flex-1 flex flex-col relative bg-[#131A29]">
            
            {activeTab === "write" ? (
              <>
                {/* TOOLBAR */}
                <div className="flex items-center gap-1 p-2 border-b border-white/5 bg-[#0B0F17]/30 text-gray-400">
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Bold"><Bold className="w-4 h-4"/></button>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Italic"><Italic className="w-4 h-4"/></button>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Heading"><Heading className="w-4 h-4"/></button>
                  <div className="w-px h-4 bg-white/10 mx-1"></div>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Code Block"><Code className="w-4 h-4"/></button>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Bullet List"><List className="w-4 h-4"/></button>
                  <div className="w-px h-4 bg-white/10 mx-1"></div>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Add Link"><LinkIcon className="w-4 h-4"/></button>
                  <button className="p-2 hover:bg-white/10 rounded hover:text-white transition-colors" title="Add Image"><ImageIcon className="w-4 h-4"/></button>
                </div>
                
                <textarea
                  value={formData.content}
                  onChange={handleContentChange}
                  className="flex-1 w-full bg-transparent p-6 text-gray-300 focus:outline-none resize-none font-mono text-sm leading-relaxed custom-scrollbar"
                  placeholder="Start writing your lesson using Markdown..."
                />
              </>
            ) : (
              <div className="absolute inset-0 w-full h-full overflow-y-auto p-8 custom-scrollbar">
                
                {/* DRAFT WATERMARK (Only shows if NOT published) */}
                {!formData.isPublished && (
                  <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 pointer-events-none select-none z-0 mix-blend-overlay opacity-10">
                    <span className="text-8xl md:text-[150px] font-black tracking-tighter text-white">DRAFT</span>
                  </div>
                )}
                
                <div className="prose prose-invert prose-lg max-w-none relative z-10 prose-pre:bg-[#0B0F17] prose-pre:border prose-pre:border-white/10 prose-headings:text-white prose-a:text-[#4F9DDE]">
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
                            className="rounded-xl !bg-[#0B0F17] !m-0 !p-5 text-sm shadow-inner"
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        ) : (
                          <code className="bg-[#0B0F17] text-[#4F9DDE] px-2 py-0.5 rounded text-sm border border-white/10 font-mono" {...props}>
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
            )}
          </div>

        </div>
      </div>
    </div>
  );
}