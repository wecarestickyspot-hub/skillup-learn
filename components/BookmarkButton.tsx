"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Bookmark, Loader2 } from "lucide-react";

interface BookmarkButtonProps {
  topicSlug: string;
  // NOTE: 'title' is removed from props because the backend safely looks it up now!
}

export default function BookmarkButton({ topicSlug }: BookmarkButtonProps) {
  const { data: session } = useSession();
  
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false); // ✅ FIX 13: Double-click protection state
  
  // ✅ FIX 21: Replaced alert() with an inline temporary UI state
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      setIsLoading(false);
      return;
    }

    // ✅ FIX 16: AbortController to prevent race conditions on rapid navigation
    const controller = new AbortController();

    const checkBookmarkStatus = async () => {
      try {
        // ✅ FIX 15: Safe URL encoding for slug
        const res = await fetch(`/api/bookmarks?topicSlug=${encodeURIComponent(topicSlug)}`, {
          signal: controller.signal,
        });

        // ✅ FIX 14: Proper error handling for initial GET
        if (!res.ok) throw new Error("Failed to fetch bookmark status");

        const data = await res.json();
        setIsBookmarked(data.bookmarked);
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Bookmark status error:", error);
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkBookmarkStatus();

    // Cleanup function
    return () => controller.abort();
  }, [session, topicSlug]);

  const toggleBookmark = async () => {
    // ✅ FIX 21: Elegant Login Prompt instead of alert()
    if (!session?.user) {
      setShowLoginPrompt(true);
      setTimeout(() => setShowLoginPrompt(false), 3000);
      return;
    }

    // ✅ FIX 13: Prevent multiple requests from rapid clicking
    if (isSaving) return;

    setIsSaving(true);
    
    // ✅ FIX 11: Storing previous state for safe rollback
    const previousState = isBookmarked;
    const desiredState = !previousState;

    // Instant UI change (Optimistic update)
    setIsBookmarked(desiredState);
    
    try {
      // ✅ Integrated with the new Idempotent Backend API (PUT request)
      const res = await fetch("/api/bookmarks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topicSlug, 
          bookmarked: desiredState // Telling the server explicitly what we want
        }),
      });

      // ✅ FIX 12: Validate mutation response
      if (!res.ok) {
        throw new Error("Failed to update bookmark");
      }
    } catch (error) {
      console.error("Bookmark mutation error:", error);
      // ✅ FIX 11: Rollback to previous state if the API fails
      setIsBookmarked(previousState);
    } finally {
      setIsSaving(false);
    }
  };

  // ✅ FIX 17: Accessible Skeleton Loading State (prevents layout shift)
  if (isLoading) {
    return (
      <button
        disabled
        aria-label="Loading bookmark status"
        className="p-3 rounded-xl border bg-bg-surface border-glassBorder text-text-muted opacity-50 flex items-center gap-2 cursor-not-allowed"
      >
        <Loader2 size={20} className="animate-spin" />
        <span className="text-sm font-bold hidden sm:block">Loading</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggleBookmark}
      // ✅ FIX 19: Disable button while saving to prevent queueing up actions
      disabled={isSaving}
      // ✅ FIX 18: Explicit Accessibility Labels for Screen Readers
      aria-label={isBookmarked ? "Remove bookmark" : "Save topic"}
      className={`p-3 rounded-xl border transition-all duration-300 flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait ${
        showLoginPrompt 
          ? "bg-red-500/10 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
          : isBookmarked 
          ? "bg-primaryNeon/10 border-primaryNeon text-primaryNeon shadow-[0_0_15px_rgba(255,107,157,0.2)]" 
          : "bg-bg-surface border-glassBorder text-text-muted hover:text-text-primary hover:border-text-muted"
      }`}
      title={isBookmarked ? "Remove Bookmark" : "Save Topic"}
    >
      <Bookmark 
        size={20} 
        className={`${isBookmarked && !showLoginPrompt ? "fill-primaryNeon" : ""} ${isSaving ? "animate-pulse" : ""}`} 
      />
      <span className="text-sm font-bold hidden sm:block">
        {showLoginPrompt ? "Login to Save" : isBookmarked ? "Saved" : "Save"}
      </span>
    </button>
  );
}