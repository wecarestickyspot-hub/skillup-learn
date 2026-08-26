import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";
import QuizBuilderClient from "./QuizBuilderClient";

export default async function QuizBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { createdAt: "asc" }
      }
    }
  });

  if (!topic) return notFound();

  // SQLite se JSON string aayegi, usko wapas array me convert karna hai Client ko dene se pehle
  const formattedQuestions = topic.questions.map(q => ({
    ...q,
    options: JSON.parse(q.options)
  }));

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link 
            href="/admin/content"
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-[#E96D3F] mb-1">
              <HelpCircle className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Quiz Builder</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {topic.title}
            </h1>
          </div>
        </div>

        {/* Client Component for Interactive Form */}
        <QuizBuilderClient topicId={topic.id} initialQuestions={formattedQuestions} />

      </div>
    </div>
  );
}