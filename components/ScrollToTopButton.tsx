"use client";

import { useState, useEffect } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";

export default function ScrollToTopButton() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Agar user 300px se zyada scroll kar le, toh Top button dikhao
      if (window.scrollY > 300) {
        setShowTop(true);
      } else {
        setShowTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-6 right-6 z-999 flex flex-col gap-2">
      {/* Scroll to Bottom Button (Hamesha dikhega ya jab top par ho) */}
      <button
        onClick={scrollToBottom}
        title="Jump to Bottom"
        className="p-3 bg-[#131A29] text-gray-400 hover:text-white border border-white/10 rounded-full shadow-lg hover:bg-white/10 transition-all backdrop-blur-md"
      >
        <ArrowDown className="w-4 h-4" />
      </button>

      {/* Scroll to Top Button (Tabhi dikhega jab user scroll karega) */}
      {showTop && (
        <button
          onClick={scrollToTop}
          title="Back to Top"
          className="p-3 bg-[#4F9DDE] text-[#0B0F17] rounded-full shadow-xl hover:bg-[#3a86c7] transition-all animate-fade-in"
        >
          <ArrowUp className="w-5 h-5 font-bold" />
        </button>
      )}
    </div>
  );
}