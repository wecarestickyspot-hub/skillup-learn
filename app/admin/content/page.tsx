import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ContentUI from "./ContentUI";
import { Category } from "@/lib/constants/categories";

export default async function ContentManagementPage() {
  const session = await requireSuperAdmin();

  if (!session) {
    redirect("/");
  }

  const topics = await prisma.topic.findMany({
    orderBy: { order: 'asc' },
    select: {
      id: true,
      slug: true,
      title: true,
      isPublished: true,
      createdAt: true,
      updatedAt: true, // ✅ FIX 1: Added updatedAt
      category: true,
    }
  });

  // DB category (string) ko strict frontend Category type me map kar rahe hain
  const typedTopics = topics.map((topic) => ({
    ...topic,
    category: topic.category as Category,
  }));

  return (
    <ContentUI initialTopics={typedTopics} />
  );
}