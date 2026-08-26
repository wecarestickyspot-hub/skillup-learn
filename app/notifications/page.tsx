// src/app/notifications/page.tsx
import { requireSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Bell, CheckCircle2, ArrowLeft, Flame, BookOpen, Trophy, Info } from "lucide-react";

// Helper for dynamic notification icons based on type
function getNotificationIcon(type: string) {
  switch (type) {
    case "STREAK_REMINDER":
      return <Flame className="w-5 h-5 text-amber-500" />;
    case "NEW_LESSON":
      return <BookOpen className="w-5 h-5 text-blue-400" />;
    case "ACHIEVEMENT":
    case "LEADERBOARD":
      return <Trophy className="w-5 h-5 text-yellow-400" />;
    default:
      return <Info className="w-5 h-5 text-primaryNeon" />;
  }
}

export default async function NotificationsPage() {
  // 1. Centralized session check using requireSession helper
  const session = await requireSession();
  if (!session || !session.user) {
    redirect("/login");
  }

  const userId = session.user.id;

  // 2. Fetch notifications with strict take limit and explicit field selection
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50, // Performance optimization to prevent unlimited rows loading
    select: {
      id: true,
      type: true,
      title: true,
      message: true,
      link: true,
      isRead: true,
      createdAt: true,
    },
  });

  return (
    <main className="min-h-screen bg-bg-main text-white py-12 px-6 lg:px-12">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-glassBorder pb-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2.5 bg-bg-surface border border-glassBorder rounded-xl hover:bg-white/5 transition-colors">
              <ArrowLeft className="w-5 h-5 text-text-muted" />
            </Link>
            <div>
              <h1 className="text-2xl font-black flex items-center gap-3">
                Notifications <Bell className="w-6 h-6 text-primaryNeon" />
              </h1>
              <p className="text-xs text-text-muted mt-1">Stay updated with your track progress and announcements.</p>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="bg-bg-surface border border-glassBorder rounded-2xl p-12 text-center">
              <Bell className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-40" />
              <h3 className="font-bold text-white mb-1">No notifications yet</h3>
              <p className="text-xs text-text-muted">When you complete tracks or new lessons drop, you'll see them here.</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`border rounded-2xl p-5 flex items-start justify-between gap-4 transition-all ${
                  notif.isRead 
                    ? "bg-bg-surface border-glassBorder opacity-80" 
                    : "bg-bg-surface border-primaryNeon/30 shadow-lg shadow-primaryNeon/5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2.5 bg-bg-main rounded-xl shrink-0 mt-0.5 border border-glassBorder">
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-primaryNeon inline-block" title="Unread" />
                      )}
                    </div>
                    <p className="text-text-muted text-xs leading-relaxed">{notif.message}</p>
                    <span className="text-[10px] text-gray-500 mt-2 block font-mono">
                      {new Date(notif.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {notif.link && (
                  <Link 
                    href={notif.link} 
                    className="px-4 py-2 bg-bg-main border border-glassBorder text-xs font-bold rounded-xl hover:text-primaryNeon transition-colors shrink-0 self-center"
                  >
                    View →
                  </Link>
                )}
              </div>
            ))
          )}
        </div>

      </div>
    </main>
  );
}