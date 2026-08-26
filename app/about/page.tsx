import Link from "next/link";
import { 
  Target, Zap, Code, BookOpen, 
  Mail, ArrowRight 
} from "lucide-react";

export const metadata = {
  title: "About Us | SkillUp Learn",
  description: "Bridging the gap between theory and industry. Learn Data Science, Full-Stack Development, and Cybersecurity, and supercharge your prep with our premium notes.",
  keywords: ["SkillUp Learn", "Coding Sikar", "Learn Programming Hindi", "Data Science", "Premium Notes"],
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0B0F17] text-white overflow-hidden pt-20">

      {/* 1. HERO SECTION */}
      <section aria-labelledby="about-heading" className="max-w-7xl mx-auto px-6 lg:px-8 py-20 text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#4F9DDE]/10 rounded-full blur-[100px] pointer-events-none -z-10" />

        <div>
          <h1 id="about-heading" className="text-4xl md:text-6xl font-black mb-6 tracking-tight">
            Quality Tech Education <br className="hidden md:block" />
            <span className="text-[#4F9DDE]">Accessible to Everyone.</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed mb-10">
            Bridging the gap between theory and industry. Learn Data Science, Full-Stack Development, and Cybersecurity through interactive tutorials, and supercharge your prep with our premium notes and cheat sheets.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link className="w-full sm:w-auto bg-[#4F9DDE] text-[#0B0F17] px-8 py-3.5 rounded-full font-bold hover:shadow-[0_0_20px_rgba(79,157,222,0.4)] hover:-translate-y-1 transition-all flex items-center justify-center gap-2" href="/topics">
              Start Coding <ArrowRight className="w-4 h-4"/>
            </Link>
            <Link className="w-full sm:w-auto border border-white/20 text-white px-8 py-3.5 rounded-full font-bold hover:bg-white/5 hover:-translate-y-1 transition-all flex items-center justify-center gap-2" href="/blog">
              Explore Premium Notes
            </Link>
          </div>
        </div>
      </section>

      {/* 2. CORE VALUES */}
      <section aria-label="Our Core Values" className="border-y border-white/5 bg-[#131A29]/50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-[#0B0F17] p-8 rounded-2xl border border-white/5 hover:border-[#4F9DDE]/30 transition-all hover:-translate-y-2">
              <div className="w-12 h-12 bg-[#4F9DDE]/10 rounded-xl flex items-center justify-center mb-6">
                <Code className="text-[#4F9DDE] w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold mb-3">Learn by Building</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Theory is boring. Here, we write code. Every tutorial focuses on building actual applications, configuring databases, and writing production-grade code.</p>
            </div>

            {/* Card 2 */}
            <div className="bg-[#0B0F17] p-8 rounded-2xl border border-white/5 hover:border-emerald-400/30 transition-all hover:-translate-y-2">
              <div className="w-12 h-12 bg-emerald-400/10 rounded-xl flex items-center justify-center mb-6">
                <BookOpen className="text-emerald-400 w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold mb-3">Premium Resources</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Access free interactive tutorials to build your foundation, and unlock our high-quality premium PDFs and cheat sheets when you are ready to deep-dive.</p>
            </div>

            {/* Card 3 */}
            <div className="bg-[#0B0F17] p-8 rounded-2xl border border-white/5 hover:border-amber-400/30 transition-all hover:-translate-y-2">
              <div className="w-12 h-12 bg-amber-400/10 rounded-xl flex items-center justify-center mb-6">
                <Zap className="text-amber-400 w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold mb-3">Hinglish Explanations</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Language shouldn't stop you from mastering tech. Complex concepts like AI, Next.js, and Networking are explained in friendly, easy-to-understand Hinglish.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STORY & TIMELINE */}
      <section aria-label="The Journey" className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-[#4F9DDE] font-bold tracking-wider uppercase text-sm mb-2 block">Our Vision</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">From Sikar, Rajasthan <br/> To The Global Web.</h2>
            <p className="text-gray-300 mb-6 leading-relaxed">
              We realized that high-quality, industry-relevant tech education often lacks practical implementation. We wanted to change that narrative by focusing purely on hands-on skills.
            </p>
            <p className="text-gray-300 leading-relaxed">
              SkillUp Learn was built to create an accessible hub where anyone can learn full-stack web development, data analysis, and system security. Explore our free guides, and level up with our premium materials.
            </p>
          </div>

          <div className="relative border-l-2 border-white/10 pl-8 space-y-10 ml-4 lg:ml-10">
            <div className="relative">
              <div className="absolute -left-[41px] top-1 w-5 h-5 bg-[#0B0F17] border-2 border-[#4F9DDE] rounded-full"></div>
              <h4 className="font-bold text-lg text-white">The Spark</h4>
              <p className="text-sm text-gray-400 mt-1">Teaching local students and seeing their passion, but realizing the lack of practical digital resources.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[41px] top-1 w-5 h-5 bg-[#0B0F17] border-2 border-emerald-400 rounded-full"></div>
              <h4 className="font-bold text-lg text-white">Writing the Code</h4>
              <p className="text-sm text-gray-400 mt-1">Developing this very platform using modern tech like Next.js, Prisma, and PostgreSQL to share advanced concepts.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[41px] top-1 w-5 h-5 bg-[#0B0F17] border-2 border-amber-400 rounded-full"></div>
              <h4 className="font-bold text-lg text-white">Continuous Growth</h4>
              <p className="text-sm text-gray-400 mt-1">Adding interactive code examples, data science tracks, and highly curated premium notes for serious learners.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CONTACT CTA */}
      <section aria-label="Contact" className="border-t border-white/10 bg-gradient-to-b from-[#131A29]/20 to-[#0B0F17]">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">Let's Talk Code!</h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            Got a question, stuck on a bug, or want to know more about our premium resources? The inbox is always open. Let's grow together.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <a 
              href="mailto:hello@skilluplearn.com" 
              className="bg-white text-[#0B0F17] px-8 py-3.5 rounded-full font-bold hover:bg-gray-200 hover:-translate-y-1 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <Mail className="w-4 h-4"/> Say Hello
            </a>
            <Link className="bg-[#131A29] border border-white/20 text-white px-8 py-3.5 rounded-full font-bold hover:bg-white/5 hover:-translate-y-1 transition-all flex items-center gap-2 w-full sm:w-auto justify-center" href="/login">
              <Target className="w-4 h-4 text-[#4F9DDE]"/> Join the Community
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}