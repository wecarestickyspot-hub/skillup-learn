import Link from "next/link";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      
      {/* Visual Indicator */}
      <div className="w-24 h-24 bg-sys-error/10 rounded-full flex items-center justify-center mb-6 border border-sys-error/30 shadow-[0_0_30px_rgba(232,93,93,0.3)]">
        <ShieldAlert className="w-12 h-12 text-sys-error" />
      </div>
      
      <h1 className="text-4xl font-extrabold text-text-primary mb-4">Access Denied</h1>
      <p className="text-xl text-text-muted mb-8 max-w-md">
        Aapke paas is secure page ko access karne ki permission nahi hai. Ye area sirf Administrators ke liye restricted hai.
      </p>
      
      {/* ✅ UX Improvement: Contextual Navigation Options */}
      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
        <Link 
          href="/profile"
          className="flex items-center justify-center gap-2 bg-bg-surface text-text-primary font-bold py-3 px-8 rounded-xl border border-glassBorder hover:bg-white/5 transition-all"
        >
          <ArrowLeft className="w-5 h-5" /> Go Back
        </Link>
        
        <Link 
          href="/"
          className="flex items-center justify-center gap-2 bg-primaryNeon text-bg-main font-bold py-3 px-8 rounded-xl hover:shadow-[0_0_15px_rgba(255,107,157,0.4)] transition-all"
        >
          <Home className="w-5 h-5" /> Go to Homepage
        </Link>
      </div>

    </div>
  );
}