"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import confetti from "canvas-confetti";
import { Trophy, Zap, AlertCircle, Loader2 } from "lucide-react";

// ✅ Step 2: Removed 'correctAnswer' from being exposed to the client
interface SmartQuizProps {
  topicId: string;
  questions: {
    id: string;
    question: string;
    options: string[];
    // Removed correctAnswer
    // NOTE: Removed 'explanation' here assuming it will be shown after full submission 
    // or fetched securely, as knowing an explanation can give away the answer before submission.
    difficulty: string;
  }[];
}

export default function SmartQuiz({ topicId, questions }: SmartQuizProps) {
  const { data: session } = useSession();

  const [currentQIndex, setCurrentQIndex] = useState(0);
  
  // State to hold user answers locally before submitting
  const [userAnswers, setUserAnswers] = useState<{ questionId: string; selectedAnswer: number }[]>([]);
  
  // Final Results State from Server
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentQIndex];

  // See if user already selected an option for this specific question
  const currentSelection = userAnswers.find(a => a.questionId === currentQ.id)?.selectedAnswer;

  const handleOptionSelect = (index: number) => {
    // Upsert the selected answer for the current question
    setUserAnswers((prev) => {
      const existingIndex = prev.findIndex(a => a.questionId === currentQ.id);
      if (existingIndex !== -1) {
        const newAnswers = [...prev];
        newAnswers[existingIndex].selectedAnswer = index;
        return newAnswers;
      }
      return [...prev, { questionId: currentQ.id, selectedAnswer: index }];
    });
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex((prev) => prev - 1);
    }
  };

  // ✅ Step 2 Flow: User answers -> questionId + selectedAnswer -> /api/quiz/save -> Server verifies
  const finishQuiz = async () => {
    if (userAnswers.length === 0) return; // Prevent empty submissions

    setIsSubmitting(true);

    try {
      // ✅ Sending strictly an array of chosen answers without trusting client scores
      const res = await fetch("/api/quiz/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          answers: userAnswers,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to submit quiz");

      // Set final server-verified results
      setFinalScore(data.score);
      setEarnedXp(data.xpEarned);
      setIsFinished(true);

      if (data.score === questions.length) {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      }

    } catch (error) {
      console.error("Failed to finalize quiz", error);
      alert("Something went wrong saving your quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // UI: QUIZ COMPLETION SCREEN
  // ----------------------------------------------------
  if (isFinished) {
    return (
      <div className="bg-[#131A29]/50 border border-white/10 p-8 text-center rounded-2xl mt-8">
        <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)]" />
        <h3 className="text-3xl font-black text-white mb-2 tracking-tight">Quiz Completed!</h3>
        <p className="text-gray-400 mb-6 font-medium">Aapne {questions.length} me se {finalScore} sahi jawab diye.</p>

        <div className="flex justify-center items-center space-x-2 bg-[#0B0F17] inline-flex px-6 py-3 rounded-full border border-white/10 mb-6 shadow-inner">
          <Zap className="text-amber-400 w-5 h-5" />
          <span className="text-xl font-black text-amber-400">{earnedXp} XP Earned</span>
        </div>

        {!session?.user && (
          <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-xl flex items-start text-left max-w-md mx-auto mt-4">
            <AlertCircle className="text-blue-400 w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-300">
              Aapka XP aur Score save nahi hua. Leaderboard par aane ke liye <a href="/login" className="text-[#E96D3F] hover:underline font-bold">Login karein</a>.
            </p>
          </div>
        )}
      </div>
    );
  }

  // ----------------------------------------------------
  // UI: ACTIVE QUIZ SCREEN
  // ----------------------------------------------------
  return (
    <div className="bg-[#0B0F17] border border-white/10 p-6 md:p-8 rounded-2xl mt-8 shadow-xl relative">
      
      {/* Loading Overlay when submitting bulk payload */}
      {isSubmitting && (
        <div className="absolute inset-0 z-10 bg-[#0B0F17]/50 rounded-2xl flex items-center justify-center backdrop-blur-[2px]">
          <Loader2 className="w-8 h-8 text-[#E96D3F] animate-spin" />
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
            currentQ.difficulty === 'BEGINNER' ? 'bg-emerald-500/10 text-emerald-400' :
            currentQ.difficulty === 'INTERMEDIATE' ? 'bg-yellow-500/10 text-yellow-400' :
            'bg-red-500/10 text-red-400'
          }`}>
            {currentQ.difficulty}
          </span>
        </div>
        <span className="bg-white/5 text-gray-400 px-3 py-1 rounded-full text-xs font-bold border border-white/10">
          Question {currentQIndex + 1} of {questions.length}
        </span>
      </div>

      {/* Question */}
      <h4 className="text-lg md:text-xl text-white font-bold mb-6 leading-relaxed">
        {currentQ.question}
      </h4>

      {/* Options */}
      <div className="space-y-3">
        {currentQ.options.map((option: string, index: number) => {
          const isSelected = currentSelection === index;
          const buttonClass = `w-full text-left px-5 py-4 rounded-xl border transition-all duration-300 font-medium ${
            isSelected 
              ? "border-[#4F9DDE]/50 bg-[#4F9DDE]/10 text-[#4F9DDE]" 
              : "border-white/10 bg-[#131A29] hover:bg-white/5 text-gray-300 hover:text-white"
          }`;

          return (
            <button
              key={index}
              onClick={() => handleOptionSelect(index)}
              disabled={isSubmitting}
              className={buttonClass}
            >
              <div className="flex justify-between items-center">
                <span>{option}</span>
                {/* Visual indicator for selection without revealing correctness */}
                {isSelected && <div className="w-3 h-3 rounded-full bg-[#4F9DDE] shadow-[0_0_8px_rgba(79,157,222,0.8)]" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation & Submit Buttons */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          onClick={handlePrevious}
          disabled={currentQIndex === 0 || isSubmitting}
          className="bg-white/5 text-white py-3 px-6 rounded-xl hover:bg-white/10 transition-all text-sm font-bold disabled:opacity-30"
        >
          ← Previous
        </button>

        {currentQIndex < questions.length - 1 ? (
          <button
            onClick={handleNext}
            disabled={currentSelection === undefined || isSubmitting}
            className="flex-1 bg-[#4F9DDE] text-[#0B0F17] font-black py-3 px-6 rounded-xl hover:shadow-[0_0_20px_rgba(79,157,222,0.4)] transition-all uppercase tracking-wider text-sm disabled:opacity-50"
          >
            Next Question →
          </button>
        ) : (
          <button
            onClick={finishQuiz}
            disabled={currentSelection === undefined || isSubmitting}
            className="flex-1 bg-[#E96D3F] text-[#0B0F17] font-black py-3 px-6 rounded-xl hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all uppercase tracking-wider text-sm disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Quiz"}
          </button>
        )}
      </div>
    </div>
  );
}