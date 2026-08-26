"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useSession } from "next-auth/react";
import SearchBar from "../SearchBar";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import UserMenu from "./UserMenu";
import XPBadge from "./XPBadge";

export interface UserStats {
  xp: number;
  streak: number;
}

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>({ xp: 0, streak: 0 });
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const { data: session, status } = useSession();

  // Robust Fetch Logic with AbortController
  useEffect(() => {
    // ✅ FIX 4: Properly clear loading state if user is logged out
    if (!session?.user?.id) {
      setIsStatsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsStatsLoading(true);

    const fetchNavbarData = async () => {
      try {
        // ✅ FIX 1 Note: Make sure `/api/user/notifications/unread` exists and returns `{ count: number }`
        const [statsRes, notifRes] = await Promise.allSettled([
          fetch('/api/user/stats', { signal: controller.signal }),
          fetch('/api/user/notifications/unread', { signal: controller.signal })
        ]);

        // Secure Stats Parsing (XP logic is now completely centralized in the backend API)
        if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
          const statsData = await statsRes.value.json();
          setUserStats(statsData);
        } else if (statsRes.status === 'fulfilled' && !statsRes.value.ok) {
          console.error("Failed to fetch user stats (Non-200 Status)");
        }

        // Real API integration for Unread Count (Graceful failure)
        if (notifRes.status === 'fulfilled' && notifRes.value.ok) {
          const notifData = await notifRes.value.json();
          setUnreadCount(notifData.count || 0);
        }

      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error("Navbar data fetch error:", error);
        }
      } finally {
        setIsStatsLoading(false);
      }
    };

    fetchNavbarData();

    // Cleanup function cancels the request if component unmounts
    return () => controller.abort();

    // ✅ FIX 3: Dependency optimized to trigger only on User ID change, preventing unnecessary re-fetches
  }, [session?.user?.id]);

  return (
    <nav className="fixed w-full top-0 z-50 bg-bg-main/90 backdrop-blur-md border-b border-glassBorder transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-extrabold tracking-wider">
              <span className="text-white">SkillUp</span>{" "}
              <span className="text-[#E96D3F]">Learn</span>
            </Link>
          </div>

          <div className="hidden md:flex flex-1 justify-center px-8">
            <div className="w-full max-w-md">
              <SearchBar />
            </div>
          </div>

          {/* Wrapper for Desktop Components */}
          <div className="hidden md:flex items-center space-x-6">
            <DesktopNav />
            <UserMenu
              session={session}
              status={status}
              userStats={userStats}
              isStatsLoading={isStatsLoading}
            />
          </div>

          {/* Mobile Right Controls */}
          <div className="md:hidden flex items-center">
            {session?.user && (
              <div className="flex items-center gap-1 mr-4 bg-white/5 px-2 py-1 rounded-full border border-white/10">
                {/* 
                  ✅ FIX 2 Note: XP badge now simply displays what the server calculates.
                  Server pulls from PlatformSetting -> Calculates true XP -> Feeds Navbar.
                */}
                <XPBadge xp={userStats.xp} streak={userStats.streak} isLoading={isStatsLoading} isMobile={true} />
              </div>
            )}
            <button
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen} // ✅ Added Aria-expanded for better accessibility
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-text-muted hover:text-text-primary focus:outline-none p-2"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <MobileNav
          session={session}
          status={status}
          unreadCount={unreadCount}
          // ✅ FIX 5: Ensure your MobileNav component actively calls `closeMenu()` on all internal <Link> clicks!
          closeMenu={() => setIsMobileMenuOpen(false)}
        />
      )}
    </nav>
  );
}