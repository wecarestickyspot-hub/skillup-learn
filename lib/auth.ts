import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function requireSession() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return null;
  }

  // 🔥 ARCHITECTURE FIX: Real-time User Status & Ban Verification
  // Indexed query, heavily optimized. Instantly catches bans or role changes after JWT creation.
  const userStatus = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isBanned: true, role: true }
  });

  // If user is deleted from DB or Banned by Admin, invalidate their access immediately!
  if (!userStatus || userStatus.isBanned) {
    return null; 
  }

  // Sync the latest role (e.g., if a user was promoted to Admin while their JWT was still active)
  session.user.role = userStatus.role;

  return session;
}

// Ye un APIs ke liye hai jahan EDITOR aur SUPER_ADMIN dono allow hone chahiye
export async function requireAdmin() {
  const session = await requireSession(); 
  
  if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "EDITOR")) {
    return null;
  }
  return session;
}

// Ye un strict APIs ke liye hai jahan SIRF SUPER_ADMIN chahiye (e.g. User delete karna, settings change karna)
export async function requireSuperAdmin() {
  const session = await requireSession(); 
  
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return null;
  }
  return session;
}