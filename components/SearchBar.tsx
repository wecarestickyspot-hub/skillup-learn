"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Search, Loader2, BookOpen, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

// The expected structure from our new backend Search API
export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  category: string;
  type: "TOPIC" | "BLOG"; // Identifies the source
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  
  // Keyboard Navigation State
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

  // Click Outside Handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ FIX 2, 4 & 5: Debounced Backend Database Search
  const fetchSearchResults = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setIsError(false);

    try {
      // NOTE: Make sure to create this robust Search API!
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
      if (!res.ok) throw new Error("Search failed");
      
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
      setIsError(true);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Implement Debounce (waits 300ms after user stops typing)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchSearchResults(query);
      setSelectedIndex(-1); // Reset keyboard selection on new search
    }, 300); // 300ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [query, fetchSearchResults]);

  // ✅ FIX 7: Professional Keyboard Navigation (Up, Down, Enter, Escape)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isFocused || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelection(results[selectedIndex]);
      } else if (results.length > 0) {
        // If Enter pressed without selection, default to the first item
        handleSelection(results[0]);
      }
    } else if (e.key === "Escape") {
      setIsFocused(false);
    }
  };

  const handleSelection = (item: SearchResult) => {
    setQuery("");
    setIsFocused(false);
    setSelectedIndex(-1);
    
    // Dynamic routing based on type
    const route = item.type === "BLOG" ? `/blog/${item.slug}` : `/topic/${item.slug}`;
    router.push(route);
  };

  // ✅ FIX 6: Removed `hidden md:block` from the wrapper. 
  // It is now the responsibility of the Navbar to handle mobile rendering (e.g. an icon that expands to full screen).
  return (
    <div className="relative w-full" ref={searchRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search topics, tutorials, or concepts..."
          className="w-full bg-[#131A29]/70 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#4F9DDE] focus:bg-[#0B0F17] transition-all shadow-inner"
          autoComplete="off"
        />
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${isFocused ? "text-[#4F9DDE]" : "text-gray-500"}`} />
        
        {/* Loading Spinner inside input */}
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Search Dropdown Results */}
      {isFocused && query.trim() !== "" && (
        <div className="absolute mt-2 w-full bg-[#0B0F17] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          
          {isError ? (
            <div className="px-4 py-6 text-red-400 text-sm flex flex-col items-center justify-center gap-2">
              <AlertCircle className="w-6 h-6 opacity-50" />
              <span>Failed to fetch results. Please try again.</span>
            </div>
          ) : results.length > 0 ? (
            <ul className="max-h-80 overflow-y-auto custom-scrollbar py-2">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <Link 
                    href={item.type === "BLOG" ? `/blog/${item.slug}` : `/topic/${item.slug}`}
                    onClick={() => {
                      setIsFocused(false);
                      setQuery("");
                    }}
                    className={`flex flex-col px-4 py-2.5 transition-colors border-l-2 ${
                      idx === selectedIndex 
                        ? "bg-white/10 border-[#4F9DDE]" // Keyboard Hover state
                        : "border-transparent hover:bg-white/5 hover:border-white/20"
                    }`}
                    onMouseEnter={() => setSelectedIndex(idx)} // Sync mouse hover with keyboard state
                  >
                    <div className="text-white font-bold text-sm truncate">{item.title}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs text-[#4F9DDE] font-semibold">{item.category}</span>
                      <span className="text-[10px] text-gray-500 flex items-center gap-1 uppercase tracking-wider">
                        • {item.type === "BLOG" ? "Article" : "Lesson"}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : !isLoading ? (
            <div className="px-4 py-8 text-gray-400 text-sm flex flex-col items-center justify-center gap-3">
              <BookOpen className="w-8 h-8 opacity-20" />
              <span>No topics or blogs found for "{query}"</span>
            </div>
          ) : null}
          
          {/* Helpful keyboard hint */}
          {results.length > 0 && (
            <div className="bg-[#131A29] px-4 py-2 border-t border-white/10 text-[10px] text-gray-500 font-medium flex items-center justify-between">
              <span>Use <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10 mx-0.5">↑</kbd> <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10 mx-0.5">↓</kbd> to navigate</span>
              <span><kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10 mx-0.5">Enter</kbd> to select</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}