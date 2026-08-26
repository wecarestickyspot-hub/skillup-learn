import { prisma } from "@/lib/prisma"; // ✅ FIX 1: Singleton Prisma Import
import { unstable_cache } from "next/cache";

// ✅ FIX 5: Next.js Cache Integration
// Database ko baar-baar hit karne se bachane ke liye hum query ko cache kar rahe hain.
// Ye cache har 60 seconds me auto-refresh hoga. Aap chaho toh Admin panel se update 
// hone par 'revalidateTag' se isko instantly invalidate bhi kar sakte ho.
const getFeatureFlag = unstable_cache(
  async (key: string) => {
    return await prisma.featureFlag.findUnique({
      where: { key }
    });
  },
  ['feature-flags-cache'], // Unique prefix
  { revalidate: 60, tags: ['feature-flags'] } 
);

// ✅ FIX 2: Renamed `userId` to `identifier`
// Agar future me Guest Users ko bhi flag check karwana ho, toh yahan `deviceId` ya `cookieId` pass kar sakte ho.
export async function isFeatureEnabled(key: string, identifier?: string): Promise<boolean> {
  try {
    const flag = await getFeatureFlag(key);

    if (!flag || !flag.isEnabled) return false;
    if (flag.rolloutPercentage >= 100) return true;
    if (flag.rolloutPercentage <= 0) return false;

    // Deterministic Rollout Calculation
    if (identifier) {
      // ✅ FIX 3: Prevent Cohort Bias
      // Ab hum `featureKey` aur `identifier` dono ko combine karke hash bana rahe hain.
      // Isse User A 'Feature X' ke liye test group me ho sakta hai, par zaroori nahi 
      // ki 'Feature Y' me bhi test group me hi aaye.
      const hashString = `${key}-${identifier}`;
      let hash = 0;
      
      for (let i = 0; i < hashString.length; i++) {
        hash = (hash << 5) - hash + hashString.charCodeAt(i);
        hash |= 0; // Convert to 32-bit integer
      }
      
      const userPercentage = Math.abs(hash) % 100;
      return userPercentage < flag.rolloutPercentage;
    }

    // Default for users without an identifier if rollout is strictly < 100
    return false;
  } catch (error) {
    console.error(`Error checking feature flag [${key}]:`, error);
    return false; // Safe fallback to disabled on error
  }
}