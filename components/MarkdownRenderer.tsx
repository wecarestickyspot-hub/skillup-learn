import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
// Code blocks ke liye Dark theme import (atom-one-dark kaafi premium lagta hai)
import "highlight.js/styles/atom-one-dark.css"; 

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        // 1. External Links handling (Security & UX)
        a: ({ node, ...props }) => (
          <a 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-[#4F9DDE] hover:underline decoration-white/30 underline-offset-4 transition-all" 
            {...props} 
          />
        ),
        
        // 2. Responsive Tables (Mobile screen overflow fix)
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto my-8 border border-white/10 rounded-xl bg-[#131A29]/50">
            <table className="w-full text-sm text-left border-collapse" {...props} />
          </div>
        ),
        th: ({ node, ...props }) => (
          <th className="px-6 py-4 border-b border-white/10 bg-white/5 font-bold text-gray-200" {...props} />
        ),
        td: ({ node, ...props }) => (
          <td className="px-6 py-4 border-b border-white/5 text-gray-300" {...props} />
        ),

        // 3. Custom Image handling (Responsive & Center aligned)
        img: ({ node, ...props }) => (
          <span className="flex justify-center my-8">
            <img 
              className="rounded-2xl border border-white/10 max-h-[500px] object-contain" 
              loading="lazy"
              {...props} 
            />
          </span>
        ),

        // 4. Blockquotes styling (Premium look)
        blockquote: ({ node, ...props }) => (
          <blockquote 
            className="border-l-4 border-[#4F9DDE] bg-[#4F9DDE]/5 px-6 py-4 rounded-r-xl my-6 font-medium text-gray-300 italic"
            {...props}
          />
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}