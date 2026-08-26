import { AlertTriangle, Info, Activity } from "lucide-react";

interface ProblemQuestion {
  q: string;
  topic: string;
  accuracy: number;
  totalAttempts: number;
}

interface QuizHeatmapProps {
  problemQuestions: ProblemQuestion[];
  worstQuestion: ProblemQuestion | null;
  hasData: boolean;
}

export default function QuizHeatmap({ problemQuestions, worstQuestion, hasData }: QuizHeatmapProps) {
  return (
    <div className="bg-bg-surface border border-glassBorder rounded-2xl p-6 md:p-8 shadow-xl">
      <h3 className="font-bold text-white mb-6 flex items-center justify-between">
        <span className="flex items-center gap-2">
          {hasData ? (
            <AlertTriangle className="w-5 h-5 text-red-400" />
          ) : (
            <Info className="w-5 h-5 text-text-muted" />
          )} 
          Quiz Heatmap (Failure Rate Analysis)
        </span>
      </h3>
      
      <div className="space-y-4">
        {!hasData ? (
          <div className="p-8 text-center text-text-muted border border-dashed border-white/10 rounded-xl">
            <Info className="w-8 h-8 mx-auto mb-2 opacity-40 text-text-muted" />
            <p className="font-medium">Not enough quiz data yet.</p>
            <p className="text-xs text-gray-500 mt-1">As students take quizzes, struggling questions will appear here automatically.</p>
          </div>
        ) : (
          problemQuestions.map((item, index) => (
            <div key={index} className="bg-bg-main p-4 rounded-xl border border-white/5 flex items-center justify-between">
              <div className="pr-4">
                <p className="text-sm font-bold text-white mb-1 line-clamp-2">{item.q}</p>
                <div className="flex gap-2 items-center">
                  <span className="text-[10px] uppercase tracking-wider text-text-muted font-bold px-2 py-0.5 bg-white/5 rounded">
                    {item.topic}
                  </span>
                  <span className="text-[10px] text-gray-500">{item.totalAttempts} attempts</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={`text-2xl font-black ${item.accuracy < 40 ? 'text-red-400' : 'text-amber-400'}`}>
                  {item.accuracy}%
                </div>
                <p className="text-[10px] text-text-muted uppercase font-bold">Accuracy</p>
              </div>
            </div>
          ))
        )}
      </div>
      
      {worstQuestion && (
        <div className="mt-6 p-4 bg-[#4F9DDE]/10 border border-[#4F9DDE]/20 rounded-xl text-sm text-[#4F9DDE] flex items-start gap-3">
          <Activity className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            <strong>Actionable Insight:</strong> Students are struggling the most with a question in <strong>{worstQuestion.topic}</strong> (Only {worstQuestion.accuracy}% got it right). Consider simplifying the lesson content or adding an interactive example.
          </p>
        </div>
      )}
    </div>
  );
}