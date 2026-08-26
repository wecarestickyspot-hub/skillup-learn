"use client";

import { useState, useRef, useEffect } from "react";
import { Bold, Italic, Heading, Code, Image as ImageIcon, Link2, Eye, History, Save, Loader2, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function ContentEditor({ initialContent = "", topicId = "" }: { initialContent?: string, topicId?: string }) {
  const [content, setContent] = useState(initialContent || "# Welcome to the Lesson\n\nWrite your markdown here...");
  const [isPublished, setIsPublished] = useState(false);
  
  // ✅ FIX 3: Actual Save States
  const [saveStatus, setSaveStatus] = useState<"idle" | "unsaved" | "saving" | "saved" | "error">("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ✅ FIX 2: Functional Toolbar (Insert Markdown at Cursor)
  const insertFormatting = (prefix: string, suffix: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + prefix + selectedText + suffix + content.substring(end);
    
    setContent(newText);
    setSaveStatus("unsaved");

    // Restore cursor position inside the formatting
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = start + prefix.length;
      textarea.selectionEnd = end + prefix.length;
    }, 0);
  };

  // ✅ FIX 4 & 5: Real Save Logic (Manual & Autosave)
  const handleSave = async (isAutoSave = false) => {
    if (!topicId) return; // Need topicId to update the DB
    
    setSaveStatus("saving");
    try {
      // NOTE: 🔐 REQUIRE SUPER ADMIN ON BACKEND!
      const res = await fetch(`/api/admin/content/${topicId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, isPublished }),
      });

      if (!res.ok) throw new Error("Save failed");
      
      setSaveStatus("saved");
      setLastSaved(new Date());
    } catch (error) {
      console.error("Save error:", error);
      setSaveStatus("error");
    }
  };

  // Auto-save logic (Debounced)
  useEffect(() => {
    if (saveStatus !== "unsaved") return;
    
    const timeoutId = setTimeout(() => {
      handleSave(true);
    }, 3000); // Autosave 3 seconds after typing stops

    return () => clearTimeout(timeoutId);
  }, [content, isPublished, saveStatus]);

  return (
    <div className="flex flex-col h-screen bg-admin-base text-text-primary relative overflow-hidden">
      
      {/* Top Toolbar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-admin-border bg-admin-sidebar z-10">
        
        {/* ✅ FIX 2: Functional Formatting Actions */}
        <div className="flex items-center gap-2 border-r border-admin-border pr-4">
          <button onClick={() => insertFormatting("**", "**")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><Bold className="w-5 h-5"/></button>
          <button onClick={() => insertFormatting("*", "*")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><Italic className="w-5 h-5"/></button>
          <button onClick={() => insertFormatting("### ")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><Heading className="w-5 h-5"/></button>
          <div className="w-px h-6 bg-admin-border mx-2"></div>
          <button onClick={() => insertFormatting("```\n", "\n```")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><Code className="w-5 h-5"/></button>
          <button onClick={() => insertFormatting("![Alt Text](", ")")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><ImageIcon className="w-5 h-5"/></button>
          <button onClick={() => insertFormatting("[Link Text](", ")")} className="p-2 text-text-muted hover:text-text-primary hover:bg-admin-hover rounded"><Link2 className="w-5 h-5"/></button>
        </div>

        {/* Status & Save Actions */}
        <div className="flex items-center gap-6">
          
          {/* ✅ FIX 3: Realistic Save State UI */}
          <div className="text-xs font-medium flex items-center gap-2">
            {saveStatus === "saving" && <><Loader2 className="w-4 h-4 animate-spin text-action-primary" /> Saving...</>}
            {saveStatus === "unsaved" && <><Save className="w-4 h-4 text-text-muted" /> Unsaved changes</>}
            {saveStatus === "error" && <><AlertCircle className="w-4 h-4 text-sys-error" /> Save failed</>}
            {saveStatus === "saved" && lastSaved && (
              <span className="text-status-pubText flex items-center gap-1">
                <Save className="w-4 h-4" /> Saved at {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          
          {/* Draft / Published Toggle (Now triggers saveState change) */}
          <div className="flex items-center gap-3 bg-admin-card px-4 py-2 rounded-lg border border-admin-border">
            <span className={`text-sm font-bold ${!isPublished ? "text-status-draftText" : "text-text-muted"}`}>Draft</span>
            <button 
              onClick={() => {
                setIsPublished(!isPublished);
                setSaveStatus("unsaved");
              }}
              className="relative w-12 h-6 rounded-full bg-admin-border transition-colors outline-none"
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-text-primary transition-all duration-300 ${isPublished ? "left-7 bg-status-pubText" : "left-1 bg-status-draftText"}`}></div>
            </button>
            <span className={`text-sm font-bold ${isPublished ? "text-status-pubText" : "text-text-muted"}`}>Published</span>
          </div>

          <button 
            onClick={() => alert("Revision History module coming soon!")} // Placeholder for future
            className="flex items-center gap-2 bg-admin-hover border border-admin-border text-text-primary px-4 py-2 rounded-lg text-sm font-medium hover:border-text-muted transition-all"
          >
            <History className="w-4 h-4" /> History
          </button>

          <button 
            onClick={() => handleSave(false)}
            disabled={saveStatus === "saving"}
            className={`px-6 py-2 rounded-lg font-bold transition-all disabled:opacity-50 ${
            isPublished 
              ? "bg-action-primary text-admin-base hover:opacity-90 shadow-[0_0_15px_rgba(79,157,222,0.3)]" 
              : "bg-transparent border border-text-muted text-text-muted hover:text-text-primary hover:border-text-primary"
          }`}>
            {isPublished ? "Update Live Version" : "Save as Draft"}
          </button>
        </div>
      </header>

      {/* Split Screen Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* DRAFT Watermark */}
        {!isPublished && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0 overflow-hidden">
            <h1 className="text-[12rem] font-black text-white/[0.02] -rotate-12 select-none tracking-widest">DRAFT</h1>
          </div>
        )}

        {/* Left: Markdown Input */}
        <div className="w-1/2 border-r border-admin-border bg-admin-editor flex flex-col relative z-10">
          <textarea 
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setSaveStatus("unsaved");
            }}
            className="flex-1 w-full p-8 bg-transparent text-text-primary font-mono text-sm leading-relaxed resize-none outline-none placeholder-text-muted/50 custom-scrollbar"
            placeholder="Start typing your lesson content here..."
            spellCheck="false"
          />
        </div>

        {/* Right: Real Live Preview */}
        <div className="w-1/2 bg-admin-base overflow-y-auto p-8 relative z-10 custom-scrollbar">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-admin-border">
            <h3 className="text-text-muted font-bold tracking-widest uppercase text-sm flex items-center gap-2">
              <Eye className="w-4 h-4" /> Live Preview
            </h3>
          </div>
          
          {/* ✅ FIX 1: Real Markdown Parsing instead of static HTML */}
          <div className="prose prose-invert prose-lg max-w-none text-gray-300">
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
              {content}
            </ReactMarkdown>
          </div>

        </div>
      </div>
    </div>
  );
}