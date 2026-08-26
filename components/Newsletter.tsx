"use client";

import { useActionState } from "react"; // NAYA IMPORT: ab ye react se aata hai
import { useFormStatus } from "react-dom";
import { subscribeToNewsletter } from "@/actions/newsletter";

const initialState = {
  success: false,
  message: "",
  error: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  
  return (
    <button 
      type="submit" 
      disabled={pending}
      className="bg-gradient-to-r from-[#E96D3F] to-amber-500 text-[#0B0F17] font-extrabold py-3 px-6 rounded-xl hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
    >
      {pending ? "Joining..." : "Get Roadmap"}
    </button>
  );
}

export default function Newsletter() {
  // HOOK UPDATED: useFormState ki jagah useActionState
  const [state, formAction] = useActionState(subscribeToNewsletter, initialState);

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 mb-20">
      <div className="bg-[#131A29] border border-white/10 p-10 rounded-3xl text-center border-l-4 border-l-[#E96D3F] shadow-2xl relative overflow-hidden">
        <h2 className="text-3xl font-bold text-white mb-4">Confused Where to Start?</h2>
        <p className="text-gray-300 mb-6 text-lg">
          Download our free step-by-step <strong className="text-[#E96D3F]">Data Science Roadmap (2026 Edition)</strong> in Hindi.
        </p>
        
        <form action={formAction} className="flex flex-col sm:flex-row justify-center max-w-md mx-auto space-y-3 sm:space-y-0 sm:space-x-3">
          <input 
            type="email" 
            name="email"
            placeholder="Enter your email address" 
            className="flex-grow bg-[#0B0F17] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#E96D3F]"
            required
          />
          <SubmitButton />
        </form>
        
        {state?.error && (
          <p className="text-red-400 mt-4 text-sm font-medium">{state.error}</p>
        )}
        {state?.success && (
          <p className="text-emerald-400 mt-4 text-sm font-medium">{state.message}</p>
        )}
      </div>
    </section>
  );
}