import Link from "next/link";
import { Trophy } from "lucide-react";
import { usePathname } from "next/navigation";

// Is array ko kal ko CMS ya constants folder se bhi laa sakte ho
export const NAV_ITEMS = [
  { name: "Topics", href: "/topics" },
  { name: "Blog", href: "/blog" },
  { name: "Leaderboard", href: "/leaderboard", icon: "Trophy" },
];

export default function DesktopNav() {
  const pathname = usePathname();

  // Ek hi unified link style function
  const getLinkStyle = (path: string, isLeaderboard: boolean) => {
    const isActive = pathname.startsWith(path);
    if (isLeaderboard) {
      return `flex items-center gap-1 pb-1 transition-colors ${isActive ? 'text-xp font-bold border-b-2 border-xp' : 'text-xp/80 hover:text-xp font-bold'}`;
    }
    return isActive 
      ? "text-primaryNeon font-bold border-b-2 border-primaryNeon pb-1 transition-colors" 
      : "text-text-muted hover:text-primaryNeon font-medium pb-1 transition-colors";
  };

  return (
    <>
      {NAV_ITEMS.map((item) => (
        <Link 
          key={item.href} 
          href={item.href} 
          className={getLinkStyle(item.href, item.icon === "Trophy")}
        >
          {item.icon === "Trophy" && <Trophy size={16} />}
          {item.name}
        </Link>
      ))}
    </>
  );
}