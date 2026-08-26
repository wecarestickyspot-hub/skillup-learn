"use client";

import { useState } from "react";
import Link from "next/link";
import { Trophy, User, Bell, LogOut, Loader2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Session } from "next-auth"; // ✅ FIX 1: Strict TypeScript integration
import SearchBar from "../SearchBar";

// ✅ ARCHITECTURE FIX: Decoupled NAV_ITEMS from DesktopNav
// Ensure you create a `constants.ts` file in the Navbar folder and export NAV_ITEMS from there.
import { NAV_ITEMS } from "./constants"; 

interface MobileNavProps {
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated";
  unreadCount: number;
  closeMenu: () => void;
}

export default function MobileNav({ session, status, unreadCount, closeMenu }: MobileNavProps) {
  const pathname = usePathname();
  
  // ✅ FIX 5: Added Logout Loading State
  const [isLoggingOut, setIsLoggingOut] = useState(false); 

  // ✅ FIX 2: Removed unnecessary useMemo for a lightweight string operation
  const displayName = 
    session?.user?.name?.split(" ")[0] || 
    session?.user?.email?.split("@")[0] || 
    "Student";

  const getLinkStyle = (path: string, isLeaderboard: boolean) => {
    // ✅ FIX 3: Strict active route matching to prevent '/' from highlighting everywhere
    const isActive = path === "/" ? pathname === path : pathname.startsWith(path);
    
    if (isLeaderboard) {
      return `block px-3 py-3 rounded-md text-base flex items-center gap-2 ${isActive ? 'bg-xp/10 text-xp font-bold' : 'text-xp/80 font-bold'}`;
    }
    return `block px-3 py-3 rounded-md text-base ${isActive ? 'bg-primaryNeon/10 text-primaryNeon font-bold' : 'text-text-muted font-medium'}`;
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut({ callbackUrl: "/" });
    closeMenu(); 
  };

  return (
  <div id="mobile-navigation" className="md:hidden bg-bg-surface border-b border-glassBorder absolute w-full left-0 top-20 shadow-xl pb-4">
      <div className="px-4 pt-4 pb-2 mb-4">
        <SearchBar />
      </div>
      
      <div className="px-4 space-y-2 flex flex-col">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} onClick={closeMenu} className={getLinkStyle(item.href, item.icon === "Trophy")}>
            {item.icon === "Trophy" && <Trophy size={18} />}
            {item.icon === "Trophy" ? ` ${item.name}` : item.name}
          </Link>
        ))}

        {status === "loading" ? (
          <div className="w-full mt-4 h-12 bg-white/5 rounded-md animate-pulse"></div>
        ) : session?.user ? (
          <div className="mt-4 flex flex-col gap-2 bg-[#0B0F17] p-4 rounded-xl border border-glassBorder">
            <div className="flex items-center justify-between mb-2">
              <Link href="/profile" onClick={closeMenu} className="flex items-center gap-2 text-text-primary font-bold hover:text-primaryNeon transition-colors">
                <div className="p-2 bg-white/5 rounded-full border border-white/10">
                  <User size={18} />
                </div>
                <span>{displayName}</span>
              </Link>
              
              <Link href="/notifications" onClick={closeMenu} aria-label="Notifications" className="relative p-2 bg-white/5 rounded-full text-text-muted hover:text-text-primary">
                <Bell size={18} />
                {/* ✅ FIX 4: Proper Notification Badge instead of an empty dot */}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sys-error px-1 text-[10px] font-bold text-white border border-[#0B0F17]">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            </div>

            {/* ✅ FIX 5: Asynchronous Logout handling with UI feedback */}
            <button
              aria-label="Logout"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="text-sys-error bg-sys-error/10 hover:bg-sys-error/20 w-full py-2.5 rounded-lg flex items-center justify-center space-x-2 font-bold transition-colors mt-2 disabled:opacity-50"
            >
              {isLoggingOut ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> <span>Logging out...</span>
                </>
              ) : (
                <>
                  <LogOut size={18} /> <span>Logout</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <Link href="/login" onClick={closeMenu} className="block w-full mt-4 bg-primaryNeon text-bg-main px-6 py-3 rounded-md text-base font-bold text-center">
            Login
          </Link>
        )}
      </div>
    </div>
  );
}