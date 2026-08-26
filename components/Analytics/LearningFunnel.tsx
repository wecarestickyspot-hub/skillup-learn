import { Filter } from "lucide-react";

interface FunnelStep {
  stage: string;
  count: number;
  percentage: number;
}

export default function LearningFunnel({ funnel }: { funnel: FunnelStep[] }) {
  return (
    <div className="bg-bg-surface border border-glassBorder rounded-2xl p-6 md:p-8 shadow-xl">
      <h3 className="font-bold text-white mb-6 flex items-center gap-2">
        <Filter className="w-5 h-5 text-primaryNeon" /> Learning Funnel Analysis
      </h3>
      <div className="space-y-6">
        {funnel.map((step, index) => (
          <div key={index} className="relative">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-bold text-gray-300">{step.stage} <span className="text-text-muted ml-2">({step.count} users)</span></span>
              <span className="font-mono text-primaryNeon font-bold">{step.percentage}%</span>
            </div>
            {/* Added aria-label for accessibility */}
            <div className="w-full bg-bg-main rounded-full h-3 border border-white/5 overflow-hidden" role="progressbar" aria-valuenow={step.percentage} aria-valuemin={0} aria-valuemax={100}>
              <div className="bg-gradient-to-r from-primaryNeon/60 to-primaryNeon h-full rounded-full transition-all duration-1000" style={{ width: `${step.percentage}%` }}></div>
            </div>
            {index < funnel.length - 1 && (
              <div className="absolute -bottom-5 right-0 text-[10px] text-text-muted font-bold">
                Drop-off: {Math.max(0, funnel[index].percentage - funnel[index+1].percentage)}%
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}