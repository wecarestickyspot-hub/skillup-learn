"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";

interface CompleteButtonProps {
  category: string; 
  topicSlug: string;
  nextTopicSlug: string | null;
  nextTopicTitle: string | undefined;
  accentColor: string;
}

export default function CompleteButton({ 
  category, 
  topicSlug, 
  nextTopicSlug, 
  nextTopicTitle, 
  accentColor 
}: CompleteButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // ✅ FIX 4, 6, 7 & 8: Slim Payload. 
      // We no longer send `isTrackCompleted` or expect the server to trust our category blindly.
      // Server will query the topicSlug, verify its category, check total track count vs user progress, and distribute XP securely.
      const response = await fetch("/api/user/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicSlug,
        }),
      });

      // ✅ FIX 1 & 9: Strict Response Verification
      // If the backend returns 401 Unauthorized or 500 Error, we throw immediately before navigation.
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save progress");
      }

      // Read securely calculated backend response
      const data = await response.json();

      // Fun little UI interaction if the backend verified track completion
      if (data.trackCompleted) {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      }

      // ✅ FIX 10: Routing correctly to `/topic/[slug]` 
      if (nextTopicSlug) {
        router.push(`/topic/${nextTopicSlug}`);
      } else {
        router.push("/topics");
      }
      
      // ✅ FIX 11: Refresh server components (useful for hydration)
      router.refresh(); 
      
    } catch (error) {
      console.error("Error saving progress:", error);
      alert("Something went wrong saving your progress. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleComplete}
      disabled={isLoading}
      className="px-6 py-3 text-[#0B0F17] text-sm font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-wait"
      style={{ backgroundColor: accentColor, boxShadow: `0 0 20px ${accentColor}40` }}
    >
      {isLoading ? (
        <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
      ) : nextTopicSlug ? (
        `Complete & Next: ${nextTopicTitle} →`
      ) : (
        <>Complete Track! 🎉 <CheckCircle className="w-4 h-4" /></>
      )}
    </button>
  );
}