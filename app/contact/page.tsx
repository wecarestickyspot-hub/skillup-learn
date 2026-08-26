import { Mail, MapPin, Clock, MessageCircle, Link as LinkIcon } from "lucide-react";

export const metadata = {
  title: "Contact Us | SkillUp Learn",
  description: "Get in touch with us for any queries, support, or feedback regarding our tech courses and premium resources.",
  keywords: ["Contact SkillUp Learn", "Tech Support", "Programming Help", "Contact Us"],
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#0B0F17] text-white pt-20 pb-24 overflow-hidden">

      {/* 1. HERO SECTION */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 pt-16 text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#4F9DDE]/10 rounded-full blur-[100px] pointer-events-none -z-10" />

        <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">
          Let's Build Something <span className="text-[#4F9DDE]">Together</span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
          Have a question about our premium resources, stuck on a code bug, or just want to say hi? We'd love to hear from you.
        </p>
      </div>

      {/* 2. CONTACT DETAILS CARDS */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Email Card */}
        <div className="bg-[#131A29] p-10 rounded-3xl border border-white/5 hover:border-[#4F9DDE]/30 transition-all flex flex-col items-center text-center gap-5 group">
          <div className="bg-[#4F9DDE]/10 p-5 rounded-2xl group-hover:bg-[#4F9DDE]/20 transition-colors">
            <Mail className="text-[#4F9DDE] w-8 h-8" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-3">Email Us</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed max-w-xs mx-auto">
              We're here to help. Send us an email and we'll get back to you.
            </p>
            <a
              href="mailto:support@skilluplearn.in"
              className="text-[#4F9DDE] font-semibold text-lg hover:underline transition-all bg-[#0B0F17] px-6 py-3 rounded-xl border border-white/5"
            >
              support@skilluplearn.in
            </a>
            <div className="flex items-center justify-center gap-2 text-gray-500 text-xs mt-4">
              <Clock className="w-3.5 h-3.5" />
              <span>We usually reply within 24–48 hours</span>
            </div>
          </div>
        </div>

        {/* Location Card */}
        <div className="bg-[#131A29] p-10 rounded-3xl border border-white/5 hover:border-[#4F9DDE]/30 transition-all flex flex-col items-center text-center gap-5 group">
          <div className="bg-[#4F9DDE]/10 p-5 rounded-2xl group-hover:bg-[#4F9DDE]/20 transition-colors">
            <MapPin className="text-[#4F9DDE] w-8 h-8" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-3">Location</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed max-w-xs mx-auto">
              We're a fully online learning platform, proudly rooted and building from Rajasthan, India.
            </p>
            <div className="text-gray-300 font-semibold text-lg bg-[#0B0F17] px-6 py-3 rounded-xl border border-white/5 inline-block">
              Sikar, Rajasthan
            </div>
          </div>
        </div>

      </div>

      {/* 3. SOCIAL / COMMUNITY LINKS */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 mt-12 flex items-center justify-center gap-4">
        <a
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Community Channel"
          className="bg-[#131A29] p-3.5 rounded-xl border border-white/5 hover:border-[#4F9DDE]/30 hover:bg-[#4F9DDE]/10 transition-all text-gray-400 hover:text-[#4F9DDE]"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <a
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Platform Links"
          className="bg-[#131A29] p-3.5 rounded-xl border border-white/5 hover:border-[#4F9DDE]/30 hover:bg-[#4F9DDE]/10 transition-all text-gray-400 hover:text-[#4F9DDE]"
        >
          <LinkIcon className="w-5 h-5" />
        </a>
      </div>

    </main>
  );
}