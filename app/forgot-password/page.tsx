"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-md bg-[#131A29]/90 border border-white/10 p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative">
        
        {/* Back to Login */}
        <Link 
          href="/login" 
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-[#4F9DDE] transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Forgot Password?
          </h1>
          <p className="text-gray-400 text-sm">
            No worries! Enter your registered email and we will send you reset instructions.
          </p>
        </div>

        {submitted ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="font-bold text-white text-lg">Check your inbox</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              If an account exists for <span className="text-white font-semibold">{email}</span>, you will receive password reset instructions shortly.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 text-xs font-bold text-emerald-400 hover:underline block mx-auto"
            >
              Didn't receive email? Try again
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl text-rose-400 text-xs font-semibold text-center">
                {error}
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nkumawat539@gmail.com"
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:border-[#4F9DDE] focus:ring-1 focus:ring-[#4F9DDE] outline-none transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-[#4F9DDE] to-[#3a86c7] text-[#0B0F17] font-extrabold rounded-xl shadow-[0_0_20px_rgba(79,157,222,0.3)] hover:shadow-[0_0_25px_rgba(79,157,222,0.5)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Sending Link...
                </>
              ) : (
                "Send Reset Instructions"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}