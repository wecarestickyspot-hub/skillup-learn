"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/atom-one-dark.css"; // Live preview me bhi same syntax highlight chahiye
import { Edit3, Eye, Columns } from "lucide-react";

interface MarkdownEditorProps {
  value: string;
  onChange: (content: string) => void;
}

export default function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  // Desktop pe default 'split' rahega, otherwise toggle kar sakte hain
  const [viewMode, setViewMode] = useState<"write" | "preview" | "split">("split");

  // Bottom bar counters
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const characterCount = value.length;

  return (
    <div className="flex flex-col h-full w-full bg-[#0B0F17]">
      
      {/* Top Toolbar - Toggle Views */}
      <div className="h-12 shrink-0 border-b border-white/10 bg-[#131A29] px-4 flex items-center gap-2">
        <button
          onClick={() => setViewMode("write")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
            viewMode === "write" ? "bg-white/10 text-white" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Edit3 className="w-4 h-4" /> Write
        </button>
        <button
          onClick={() => setViewMode("preview")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
            viewMode === "preview" ? "bg-white/10 text-white" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Eye className="w-4 h-4" /> Preview
        </button>
        <button
          onClick={() => setViewMode("split")}
          className={`hidden md:flex px-3 py-1.5 rounded-md text-sm font-medium items-center gap-2 transition-all ${
            viewMode === "split" ? "bg-white/10 text-white" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Columns className="w-4 h-4" /> Split
        </button>
      </div>

      {/* Main Editing Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* TEXTAREA PANE (Hidden if mode is 'preview') */}
        {(viewMode === "write" || viewMode === "split") && (
          <div className={`${viewMode === "split" ? "w-1/2 border-r border-white/10" : "w-full"} h-full`}>
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Write your markdown content here..."
              className="w-full h-full bg-transparent text-gray-300 p-6 outline-none resize-none font-mono text-sm leading-relaxed hidden-scrollbar placeholder:text-gray-600"
            />
          </div>
        )}

        {/* PREVIEW PANE (Hidden if mode is 'write') */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className={`${viewMode === "split" ? "w-1/2" : "w-full"} h-full overflow-y-auto hidden-scrollbar bg-[#0B0F17] p-6`}>
            <div
              className="
                prose prose-invert max-w-none
                prose-headings:text-white
                prose-a:text-[#4F9DDE]
                
                prose-code:text-[#4F9DDE]
                prose-code:bg-[#4F9DDE]/10
                prose-code:px-1.5
                prose-code:py-0.5
                prose-code:rounded
                
                prose-pre:bg-[#0A0E17]
                prose-pre:border
                prose-pre:border-white/10
                prose-pre:rounded-xl
                prose-pre:p-0
                
                prose-blockquote:border-l-4
                prose-blockquote:border-l-[#4F9DDE]
                prose-blockquote:bg-[#4F9DDE]/5
                prose-blockquote:py-1
                prose-blockquote:px-4
                prose-blockquote:text-gray-300
                prose-blockquote:italic
                
                prose-table:border-collapse
                prose-table:w-full
                prose-th:border
                prose-th:border-white/10
                prose-th:bg-[#131A29]
                prose-th:px-4
                prose-th:py-2
                prose-td:border
                prose-td:border-white/10
                prose-td:px-4
                prose-td:py-2
              "
            >
              {value.trim() ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {value}
                </ReactMarkdown>
              ) : (
                <div className="text-gray-600 italic h-full flex items-center justify-center">
                  Live preview will appear here...
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar (Aapke snippet se) */}
      <div className="h-9 shrink-0 border-t border-white/10 bg-[#131A29] px-4 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>{wordCount} words</span>
          <span>{characterCount} characters</span>
        </div>
        <span>Markdown</span>
      </div>
      
    </div>
  );
}