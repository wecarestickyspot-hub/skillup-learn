import { prisma } from "@/lib/prisma";
import Hero from "@/components/Hero";
import CategoryGrid from "@/components/CategoryGrid";
import Newsletter from "@/components/Newsletter";

export default async function Home() {
  // CRITICAL FIX: distinct ya specific fields ke sath call taaki O(N^2) ruk sake.
  const publishedTopics = await prisma.topic.findMany({
    where: { isPublished: true },
    select: { category: true, slug: true }
  });

  // O(1) Lookup Strategy: Create a dictionary/map of category -> slug
  const topicMap: Record<string, string> = {};
  publishedTopics.forEach((t) => {
    // Only stores the first instance (or you can adjust logic to find specific starting courses)
    if (!topicMap[t.category.toLowerCase()]) {
      topicMap[t.category.toLowerCase()] = t.slug;
    }
  });

  return (
    <div className="flex flex-col items-center w-full bg-[#0B0F17] text-white">
      <Hero />
      <CategoryGrid topicMap={topicMap} />
      <Newsletter />
    </div>
  );
}