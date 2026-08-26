"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bell, Flame, BookOpen, Trophy, Info, Check, Loader2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

// ✅ FIX 14 & 23: Strict Union Type
export type NotificationType = "STREAK_REMINDER" | "NEW_LESSON" | "ACHIEVEMENT" | "SYSTEM" | "LEADERBOARD";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

// ✅ FIX 2: Bulletproof timeAgo (No future negative dates)
function timeAgo(dateString: string) {
  const date = new Date(dateString);
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ago";
  return Math.floor(seconds) + "s ago";
}

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // ✅ FIX 19 & 20: Loading and Error States
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // ✅ FIX 4, 5, 21, 22: Centralized fetch with polling & silent refresh support
  const fetchNotifications = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setIsError(false);
    
    try {
      const res = await fetch('/api/notifications');
      if (!res.ok) throw new Error("Failed to fetch notifications");
      
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Notification fetch error:", error);
      setIsError(true);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  // 1. Initial Load & Polling every 60s
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => fetchNotifications(true), 60000);
    return () => clearInterval(interval);
  }, []);

  // 2. Refresh immediately when user opens the dropdown
  useEffect(() => {
    if (isOpen) {
      fetchNotifications(true);
    }
  }, [isOpen]);

  // Click Outside Handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ FIX 7: Proper Error Handling for Mark All Read
  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/notifications/mark-read', { method: 'PATCH' });
      if (!res.ok) throw new Error("API failed to mark all as read");
      
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error("Mark all read error:", error);
    }
  };

  // ✅ FIX 8, 9 & 18: Individual Read Flow & Clickability
  const handleNotificationClick = async (notif: Notification) => {
    setIsOpen(false); // Immediate UX response

    if (!notif.isRead) {
      // Optimistic UI update
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));

      try {
        // NOTE: Make sure you create this API route!
        const res = await fetch(`/api/notifications/${notif.id}/read`, { method: 'PATCH' });
        if (!res.ok) throw new Error("Failed to mark individual notification as read");
      } catch (error) {
        console.error("Individual mark read error:", error);
        // Optional: Revert optimistic update here if needed
      }
    }

    if (notif.link) {
      router.push(notif.link);
    }
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "STREAK_REMINDER": return <Flame className="w-5 h-5 text-amber-500" />;
      case "NEW_LESSON": return <BookOpen className="w-5 h-5 text-blue-400" />;
      case "ACHIEVEMENT": return <Trophy className="w-5 h-5 text-yellow-400" />;
      case "LEADERBOARD": return <Trophy className="w-5 h-5 text-emerald-400" />;
      default: return <Info className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        aria-label="Notifications"
        aria-expanded={isOpen} // ✅ FIX 12: Accessibility
        aria-controls="notification-dropdown"
        onClick={() => setIsOpen(!isOpen)}
        className="text-text-muted hover:text-text-primary transition-colors relative p-1 focus:outline-none"
      >
        <Bell size={20} />
        {/* ✅ FIX 11: Numbered Badge Instead of a Dot */}
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sys-error px-1 text-[10px] font-bold text-white border border-bg-main">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div id="notification-dropdown" className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#0B0F17] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
          
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#131A29]">
            <h3 className="font-bold text-white">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-[#4F9DDE] hover:text-white transition-colors flex items-center gap-1 font-medium">
                <Check size={14} /> Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar">
            {/* ✅ FIX 19 & 20: Loading & Error States */}
            {isLoading && notifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-gray-500">
                <Loader2 className="w-6 h-6 animate-spin text-[#4F9DDE] mb-3" />
                <p className="text-sm font-medium">Loading notifications...</p>
              </div>
            ) : isError && notifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-gray-500">
                <AlertCircle className="w-8 h-8 text-red-400 mb-2 opacity-80" />
                <p className="text-sm font-medium text-gray-300">Unable to load notifications</p>
                <button onClick={() => fetchNotifications()} className="mt-4 text-xs font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-white transition-colors">
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-gray-500">
                <Bell size={32} className="mb-2 opacity-20" />
                <p className="text-sm font-medium">No new notifications</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const isClickable = notif.link || !notif.isRead;
                
                return (
                  <div 
                    key={notif.id}
                    onClick={() => isClickable ? handleNotificationClick(notif) : undefined}
                    className={`p-4 border-b border-white/5 transition-colors flex gap-3 ${
                      notif.isRead ? "bg-transparent" : "bg-[#1A2A3A]/80"
                    } ${isClickable ? "cursor-pointer hover:bg-white/5" : "cursor-default"}`}
                  >
                    <div className="shrink-0 mt-1">
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-sm font-bold ${notif.isRead ? "text-gray-300" : "text-gray-100"}`}>{notif.title}</h4>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-2 leading-relaxed">{notif.message}</p>
                      <span className="text-[10px] font-bold text-gray-500 mt-2 block uppercase tracking-wider">
                        {timeAgo(notif.createdAt)}
                      </span>
                    </div>
                    {!notif.isRead && (
                      <div className="shrink-0 flex items-center">
                        <div className="w-2 h-2 bg-[#4F9DDE] rounded-full shadow-[0_0_8px_rgba(79,157,222,0.8)]"></div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-2 border-t border-white/10 bg-[#131A29] text-center">
            <Link href="/notifications" onClick={() => setIsOpen(false)} className="text-xs font-bold text-gray-400 hover:text-white transition-colors block py-2">
              View All History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}