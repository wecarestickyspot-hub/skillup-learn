import { Flame, Zap } from "lucide-react";

interface XPBadgeProps {
  xp: number;
  streak: number;
  isLoading: boolean;
  isMobile?: boolean;
}

export default function XPBadge({ xp, streak, isLoading, isMobile = false }: XPBadgeProps) {
  if (isLoading) {
    return isMobile ? (
      <div className="w-12 h-4 bg-white/10 rounded animate-pulse"></div>
    ) : (
      <div className="flex gap-2 items-center">
        <div className="w-8 h-4 bg-white/10 rounded animate-pulse"></div>
        <div className="w-px h-4 bg-white/20"></div>
        <div className="w-8 h-4 bg-white/10 rounded animate-pulse"></div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <>
        <Flame size={14} className="text-streak" />
        <span className="text-xs font-black text-streak mr-1">{streak}</span>
        <Zap size={14} className="text-xp" />
        <span className="text-xs font-black text-xp">{xp}</span>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <Flame size={16} className="text-streak" />
        <span className="text-sm font-black text-streak">{streak}</span>
      </div>
      <div className="w-px h-4 bg-white/20"></div>
      <div className="flex items-center gap-1">
        <Zap size={16} className="text-xp fill-xp/20" />
        <span className="text-sm font-black text-xp">{xp}</span>
      </div>
    </>
  );
}