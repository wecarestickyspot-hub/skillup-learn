import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import UserManagementClient from "./UserManagementClient";

// Shared type matching frontend expectations
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  isBanned: boolean;
  createdAt: Date;
  totalXp: number;
  quizzesTaken: number;
};

export default async function AdminUsersPage() {
  // ✅ FIX 1: Absolute Security - Block unauthorized access
  const session = await requireSuperAdmin();
  if (!session) {
    redirect("/login");
  }

  try {
    // Fetch dynamic gamification multiplier to prevent hardcoded logic
    const gamificationSetting = await prisma.platformSetting.findUnique({
      where: { key: "XP_QUIZ" }
    });
    // Fallback to 20 if setting is missing to ensure system doesn't crash
    const QUIZ_XP_MULTIPLIER = gamificationSetting ? Number(gamificationSetting.value) : 20;

    // ✅ FIX 2 & 6: Fetch using singleton Prisma and basic pagination prep limit (take 500)
    // Note: A full pagination implementation requires searchParams, but this prevents huge DB dumps.
    const users = await prisma.user.findMany({
      take: 500, 
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true, // ✅ FIX 8: Added role
        isBanned: true,
        createdAt: true,
        quizScores: { select: { score: true } } // Note: XP logic should ideally move to an XP_Transaction table later
      },
      orderBy: { createdAt: "desc" }
    });

    const formattedUsers: AdminUser[] = users.map(user => ({
      id: user.id,
      // ✅ FIX 9: Cleaned up fallback strings directly mapped to type expectations
      name: user.name ?? "Unknown",
      email: user.email ?? "No Email",
      image: user.image,
      role: user.role,
      isBanned: user.isBanned,
      createdAt: user.createdAt,
      // ✅ FIX 4: Replaced hard-coded XP logic with dynamic DB value
      totalXp: user.quizScores.reduce((acc, curr) => acc + (curr.score * QUIZ_XP_MULTIPLIER), 0),
      quizzesTaken: user.quizScores.length
    }));

    return <UserManagementClient initialUsers={formattedUsers} />;
    
  } catch (error) {
    console.error("Failed to load admin users:", error);
    // ✅ FIX 12: Generic fallback component. Creating `error.tsx` in this folder is highly recommended.
    return (
      <div className="min-h-screen bg-[#0B0F17] text-white p-10 text-center">
        <h1 className="text-xl text-red-500 font-bold mb-2">Error Loading User Data</h1>
        <p className="text-gray-400">Please check server logs for more details.</p>
      </div>
    );
  }
}