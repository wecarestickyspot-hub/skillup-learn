"use client";

import { useState } from "react";
import Link from "next/link";
import { User, LogOut, Loader2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { Session } from "next-auth"; // ✅ FIX 6: Strict typing instead of 'any'
import XPBadge from "./XPBadge";

// ✅ ARCHITECTURE FIX 4, 5 & 11: Replacing standard link with the advanced Dropdown component
import NotificationDropdown from "../Navbar/NotificationDropdown"; // This component handles its own state, fetching, and polling

interface UserMenuProps {
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated"; // ✅ FIX 7: Literal Types
  userStats: { xp: number; streak: number };
  isStatsLoading: boolean;
  // unreadCount is completely REMOVED from props because NotificationDropdown manages its own state
}

export default function UserMenu({ 
  session, 
  status, 
  userStats, 
  isStatsLoading 
}: UserMenuProps) {
  
  // ✅ FIX 5: Added Logout Loading State
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // ✅ FIX 8: Removed unnecessary useMemo for lightweight string operation
  const displayName = 
    session?.user?.name?.split(" ")[0] || 
    session?.user?.email?.split("@")[0] || 
    "Student";

  // ✅ FIX 9: Clean loading placeholder
  if (status === "loading") {
    return <div className="w-32 h-8 bg-bg-surface rounded-full animate-pulse pl-4 border-l border-white/10"></div>;
  }

  // ✅ FIX 10: Smooth unauthenticated state
  if (!session?.user) {
    return (
      <Link href="/login" className="border border-primaryNeon text-primaryNeon hover:bg-primaryNeon hover:text-bg-main px-6 py-2 rounded-full text-sm font-bold transition-all duration-300">
        Login
      </Link>
    );
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="flex items-center space-x-4 pl-4 border-l border-white/10">
      
      {/* 1. XP Badge Section */}
      <Link href="/profile" title="View Progress" className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/10 transition-all cursor-pointer">
        {/* ✅ FIX 15: Safe fallback for userStats in case parent sends undefined */}
        <XPBadge 
          xp={userStats?.xp ?? 0} 
          streak={userStats?.streak ?? 0} 
          isLoading={isStatsLoading} 
        />
      </Link>

      {/* 2. Notification System */}
      {/* ✅ FIX 4, 5, 11 & 12: Embedded the advanced drop-down directly. 
          It manages its own data fetching, unread state, and polling! */}
      <div className="flex items-center justify-center">
        <NotificationDropdown />
      </div>

      {/* 3. Profile Access */}
      <Link href="/profile" className="flex items-center gap-2 text-sm text-text-primary font-bold hover:text-primaryNeon transition-colors group" title="Command Center">
        <div className="p-1.5 bg-white/5 rounded-full border border-white/10 group-hover:border-primaryNeon/50 transition-colors">
          <User size={16} />
        </div>
        <span>{displayName}</span>
      </Link>

      {/* 4. Logout Action */}
      <button
        aria-label="Logout"
        disabled={isLoggingOut}
        onClick={handleLogout}
        className="text-text-muted hover:text-sys-error transition-colors p-1.5 rounded-lg hover:bg-sys-error/10 ml-2 disabled:opacity-50"
        title="Logout"
      >
        {isLoggingOut ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />}
      </button>

    </div>
  );
}