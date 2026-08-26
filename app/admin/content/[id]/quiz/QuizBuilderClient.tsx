"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, CheckCircle2, AlertCircle, Loader2, Save } from "lucide-react";

type Question = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string | null;
  difficulty: string;
  isPublished: boolean;
};

type QuizBuilderClientProps = {
  topicId: string;
  initialQuestions: Question[];
};

export default function QuizBuilderClient({ topicId, initialQuestions }: QuizBuilderClientProps) {
  const router = useRouter();
  
  // ✅ FIX 3 & 4: Using local state properly for rendering and immediate updates
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
  // ✅ FIX 5: Replaced alert() with dedicated UI state
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [newQ, setNewQ] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
    difficulty: "BEGINNER",
    isPublished: true,
  });

  // ✅ FIX 10: Functional state updates for nested object modifications
  const handleAddOption = () => {
    if (newQ.options.length < 6) {
      setNewQ((prev) => ({ ...prev, options: [...prev.options, ""] }));
    }
  };

  const handleRemoveOption = (index: number) => {
    if (newQ.options.length > 2) {
      setNewQ((prev) => {
        const updatedOptions = prev.options.filter((_, i) => i !== index);
        // Reset correct answer if it goes out of bounds
        const updatedCorrect = prev.correctAnswer >= updatedOptions.length ? 0 : prev.correctAnswer;
        return { ...prev, options: updatedOptions, correctAnswer: updatedCorrect };
      });
    }
  };

  const handleSave = async (isPublished: boolean) => {
    // ✅ FIX 7: Defensive double-submit guard
    if (isSubmitting) return;

    setErrorMessage("");
    setSuccessMessage("");

    // ✅ FIX 11: Frontend validation matches backend requirements
    if (newQ.question.trim().length < 5) {
      setErrorMessage("Question must be at least 5 characters long.");
      return;
    }
    
    // ✅ FIX 15: Basic duplicate options check for better UX
    const filledOptions = newQ.options.map(o => o.trim()).filter(o => o !== "");
    if (filledOptions.length < 2) {
      setErrorMessage("Please provide at least 2 valid options.");
      return;
    }
    if (new Set(filledOptions).size !== filledOptions.length) {
      setErrorMessage("Options must be unique.");
      return;
    }

    setIsSubmitting(true);

    try {
      // ✅ FIX 1: Updated API URL to RESTful standard
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          ...newQ,
          options: filledOptions,
          isPublished,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to add question");
      }

      // ✅ FIX 4: Immediately append to local state instead of relying purely on refresh
      setQuestions((prev) => [...prev, data.question]);
      setSuccessMessage(isPublished ? "Question Published!" : "Draft Saved!");
      
      // Reset form
      setNewQ({
        question: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        explanation: "",
        difficulty: "BEGINNER",
        isPublished: true,
      });

      router.refresh(); // Sync server state in background
      
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    // ✅ FIX 20: Built-in confirm for now, but wired safely
    if (!window.confirm("Are you sure you want to permanently delete this question?")) return;

    setIsDeleting(id);
    setErrorMessage("");

    try {
      // ✅ FIX 2: Updated DELETE API URL format
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      // ✅ FIX 6: Handle delete failures properly
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete question");
      }

      // ✅ FIX 3 & 21: Instantly remove from local state for snappy UX
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      setSuccessMessage("Question deleted!");
      setTimeout(() => setSuccessMessage(""), 3000);
      
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Failed to delete question.");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Messages */}
      {errorMessage && (
        <div role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{errorMessage}</p>
        </div>
      )}
      
      {successMessage && (
        <div role="status" className="p-4 rounded-xl bg-[#3FBF7F]/10 border border-[#3FBF7F]/20 text-[#3FBF7F] flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{successMessage}</p>
        </div>
      )}

      {/* QUESTION CREATOR FORM */}
      <div className="bg-[#131A29] border border-white/10 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6">Add New Question</h2>
        
        <div className="space-y-6">
          {/* Question Text */}
          <div>
            <label className="block text-sm font-semibold text-gray-400 mb-2">Question Text</label>
            <textarea
              // ✅ FIX 12: Backend length limits matched in UI
              maxLength={1000}
              value={newQ.question}
              onChange={(e) => setNewQ((prev) => ({ ...prev, question: e.target.value }))}
              placeholder="What is the output of..."
              className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#E96D3F] transition-colors resize-none min-h-[100px]"
            />
            <div className="text-right text-xs text-gray-600 mt-1">{newQ.question.length}/1000</div>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-400 mb-3">Options & Correct Answer</label>
            <div className="space-y-3">
              {newQ.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <button
                    // ✅ FIX 8 & 9: Explicit type="button" and accessibility attributes
                    type="button"
                    aria-label={`Mark option ${idx + 1} as correct`}
                    aria-pressed={newQ.correctAnswer === idx}
                    onClick={() => setNewQ((prev) => ({ ...prev, correctAnswer: idx }))}
                    className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
                      newQ.correctAnswer === idx 
                        ? "border-[#3FBF7F] bg-[#3FBF7F]/20 text-[#3FBF7F]" 
                        : "border-white/10 hover:border-white/30 text-transparent"
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    // ✅ FIX 13: Max length for options
                    maxLength={300}
                    value={opt}
                    onChange={(e) => setNewQ((prev) => {
                      const newOptions = [...prev.options];
                      newOptions[idx] = e.target.value;
                      return { ...prev, options: newOptions };
                    })}
                    placeholder={`Option ${idx + 1}`}
                    className={`flex-1 bg-[#0B0F17] border rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-colors ${
                      newQ.correctAnswer === idx ? "border-[#3FBF7F]/50" : "border-white/10 focus:border-[#E96D3F]"
                    }`}
                  />
                  {newQ.options.length > 2 && (
                    <button
                      type="button"
                      aria-label="Remove option"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-3 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            {newQ.options.length < 6 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="mt-4 text-sm font-bold text-[#E96D3F] hover:text-[#ff895e] flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Option
              </button>
            )}
          </div>

          {/* Explanation & Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-400 mb-2">Explanation (Optional)</label>
              <textarea
                // ✅ FIX 14: Max length for explanation
                maxLength={2000}
                value={newQ.explanation || ""}
                onChange={(e) => setNewQ((prev) => ({ ...prev, explanation: e.target.value }))}
                placeholder="Explain why the answer is correct..."
                className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E96D3F] transition-colors resize-none h-24"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-2">Difficulty</label>
              <select
                value={newQ.difficulty}
                onChange={(e) => setNewQ((prev) => ({ ...prev, difficulty: e.target.value }))}
                className="w-full bg-[#0B0F17] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#E96D3F]"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSave(false)}
              className="px-6 py-3 rounded-xl border border-white/10 text-gray-300 font-bold text-sm hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSave(true)}
              className="px-6 py-3 rounded-xl bg-[#E96D3F] text-[#0B0F17] font-black text-sm hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Publish Question
            </button>
          </div>
        </div>
      </div>

      {/* EXISTING QUESTIONS LIST */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          {/* ✅ FIX 3: Counting correct state length */}
          Topic Questions <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-gray-400">{questions.length}</span>
        </h3>
        
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="text-center p-10 bg-white/5 border border-white/10 rounded-2xl border-dashed">
              <p className="text-gray-400 text-sm">No questions added yet. Create one above!</p>
            </div>
          ) : (
            questions.map((q, i) => (
              <div key={q.id} className="bg-[#131A29] border border-white/10 rounded-2xl p-5 md:p-6 group relative">
                
                {/* Header */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-white/5 text-gray-400 font-mono text-xs px-2 py-1 rounded border border-white/10">
                      Q{i + 1}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded ${
                      q.difficulty === "BEGINNER" ? "bg-[#3FBF7F]/10 text-[#3FBF7F]" :
                      q.difficulty === "INTERMEDIATE" ? "bg-amber-500/10 text-amber-500" :
                      "bg-red-500/10 text-red-500"
                    }`}>
                      {q.difficulty}
                    </span>
                    {!q.isPublished && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded bg-gray-500/10 text-gray-400 border border-gray-500/20">
                        Draft
                      </span>
                    )}
                  </div>
                  
                  {/* ✅ FIX 22 & 23: Mobile visible, desktop hover delete, with a11y label */}
                  <button
                    type="button"
                    aria-label={`Delete question ${i + 1}`}
                    onClick={() => handleDelete(q.id)}
                    disabled={isDeleting === q.id}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 disabled:opacity-50"
                  >
                    {isDeleting === q.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>

                {/* Question Text */}
                <p className="text-white font-medium mb-5">{q.question}</p>

                {/* Options List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* ✅ FIX 16: Defensive array mapping */}
                  {Array.isArray(q.options) && q.options.map((opt, optIdx) => (
                    <div key={optIdx} className={`p-3 rounded-xl border text-sm flex items-start gap-3 ${
                      q.correctAnswer === optIdx 
                        ? "bg-[#3FBF7F]/10 border-[#3FBF7F]/30 text-white" 
                        : "bg-[#0B0F17] border-white/5 text-gray-400"
                    }`}>
                      <div className="mt-0.5">
                        {q.correctAnswer === optIdx ? (
                          <CheckCircle2 className="w-4 h-4 text-[#3FBF7F]" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-600" />
                        )}
                      </div>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}