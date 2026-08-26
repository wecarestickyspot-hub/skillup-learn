"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react"; // ✅ FIX 6: Password visibility icons

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // ✅ FIX 6: Toggle state
  
  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // ✅ FIX 2 & 10: Input Normalization before any processing
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    if (isLogin) {
      // --- LOGIN FLOW ---
      try { // ✅ FIX 4: Proper try/catch wrapper for login
        const res = await signIn("credentials", {
          redirect: false,
          email: normalizedEmail,
          password,
        });

        if (res?.error) {
          setError("Invalid email or password"); // ✅ FIX 11: Maintained generic error
        } else {
          router.push("/"); 
          router.refresh();
        }
      } catch (err) {
        setError("An unexpected error occurred. Please try again.");
      } finally {
        setLoading(false);
      }
    } else {
      // --- SIGNUP FLOW ---
      
      // ✅ FIX 1: Frontend basic validation before hitting API
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: normalizedName, email: normalizedEmail, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Registration failed. Please try again.");
          setLoading(false);
          return;
        }

        // Signup success hone ke baad automatically login karna
        const loginResult = await signIn("credentials", { 
          redirect: false, 
          email: normalizedEmail, 
          password 
        });

        // ✅ FIX 3: Check auto-login result instead of blind redirect
        if (loginResult?.error) {
          setError("Account created, but automatic login failed. Please sign in manually.");
          setIsLogin(true);
          setPassword(""); // Clear password for security
        } else {
          router.push("/");
          router.refresh();
        }
      } catch (err) {
        setError("Failed to connect to server. Please check your connection.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="glass-card w-full max-w-md p-8 relative overflow-hidden border-t-4 border-t-primaryNeon">
        {/* Glow effect */}
        <div className="absolute top-[-50px] left-1/2 transform -translate-x-1/2 w-32 h-32 bg-primaryNeon/20 rounded-full blur-[50px] pointer-events-none" />
        
        <div className="text-center mb-8 relative z-10">
          <h2 className="text-3xl font-extrabold text-white">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-gray-400 mt-2">
            {isLogin ? "Sign in to continue your learning journey." : "Join to save progress and take quizzes."}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
                className="w-full bg-darkBg/50 border border-glassBorder rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primaryNeon transition-colors"
                placeholder="Rahul Kumar"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-darkBg/50 border border-glassBorder rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primaryNeon transition-colors"
              placeholder="student@example.com"
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-300">Password</label>
              {/* ✅ FIX 8: Forgot Password Link */}
              {isLogin && (
                <Link href="/forgot-password" className="text-xs text-primaryNeon hover:underline">
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"} // ✅ FIX 6: Show/Hide logic
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-darkBg/50 border border-glassBorder rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primaryNeon transition-colors pr-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {/* ✅ FIX 5: Password Strength UI Hint */}
            {!isLogin && (
              <p className="text-xs text-gray-500 mt-2">
                Must be at least 8 characters long.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primaryNeon text-darkBg font-bold py-3 rounded-lg hover:shadow-[0_0_15px_rgba(0,246,255,0.4)] transition-all mt-4 disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? (
               <span className="w-5 h-5 border-2 border-darkBg border-t-transparent rounded-full animate-spin"></span>
            ) : isLogin ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400 relative z-10">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setPassword(""); // Clear password field when switching
            }} 
            className="text-primaryNeon hover:underline font-medium"
          >
            {isLogin ? "Sign up free" : "Sign in here"}
          </button>
        </div>
      </div>
    </div>
  );
}