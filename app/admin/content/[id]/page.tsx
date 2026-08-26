// app/admin/content/[id]/page.tsx
import { requireSuperAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditTopicClient from "./EditTopicClient";

export default async function EditTopicPage({ params }: { params: Promise<{ id: string }> }) {
  // 1. Centralized Super Admin check (No `as any`)
  const session = await requireSuperAdmin();
  if (!session) {
    // If not logged in, redirect to login. If logged in as student, redirect to home.
    redirect("/"); 
  }

  // 2. Await route parameters per Next.js requirements
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // 3. Fetch specific topic from database using singleton prisma
  const topic = await prisma.topic.findUnique({
    where: { id },
  });

  // 4. Handle 404 professionally with Next.js built-in notFound()
  if (!topic) {
    notFound();
  }

  return <EditTopicClient initialData={topic} />;
}