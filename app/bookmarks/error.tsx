"use client"; // Next.js rule: Error boundaries must be Client Components

import { useEffect } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";

export default function BookmarksError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Ye error hum server logs (ya Sentry/Datadog) mein bhejne ke liye print karte hain
    console.error("Bookmarks Page Crashed:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="glass-card p-10 max-w-md w-full bg-[#131A29]/80 border border-red-500/20 shadow-2xl rounded-3xl backdrop-blur-md relative overflow-hidden">
        
        {/* Background Glow Effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-red-500/20 blur-[50px] rounded-full pointer-events-none" />

        <AlertOctagon className="w-16 h-16 text-red-400 mx-auto mb-6 relative z-10" />
        
        <h2 className="text-2xl font-black text-white mb-3 relative z-10">
          Unable to Load Bookmarks
        </h2>
        
        <p className="text-gray-400 text-sm mb-8 leading-relaxed relative z-10">
          We encountered an unexpected issue while fetching your saved topics. 
          Our servers might be taking a quick nap.
        </p>

        <button
          onClick={() => reset()} // Next.js function jo automatically page re-render karta hai
          className="flex items-center justify-center gap-2 w-full bg-[#4F9DDE]/10 hover:bg-[#4F9DDE]/20 text-[#4F9DDE] border border-[#4F9DDE]/30 py-3.5 px-6 rounded-xl font-bold transition-all active:scale-95 group relative z-10"
        >
          <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          Try Again
        </button>
      </div>
    </div>
  );
}