import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata = {
  title: "Terms and Conditions | SkillUp Learn",
  description: "Terms and Conditions for SkillUp Learn. Read our rules, guidelines, and intellectual property policies for using our digital learning platform.",
  keywords: ["Terms of Service", "SkillUp Learn Terms", "Terms and Conditions", "EdTech Terms"],
};

export default function TermsOfServicePage() {
  const lastUpdated = "August 15, 2026";

  return (
    <main className="min-h-screen bg-[#0B0F17] text-gray-300 pt-20 pb-24 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 pt-16 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#4F9DDE]/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        
        <div className="flex items-center gap-3 mb-4">
          <FileText className="text-[#4F9DDE] w-8 h-8" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            Terms & <span className="text-[#4F9DDE]">Conditions</span>
          </h1>
        </div>
        <p className="text-gray-400 text-lg">Last updated: {lastUpdated}</p>
      </div>

      {/* 2. TERMS CONTENT */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 mt-12 space-y-10">
        
        {/* Section 1 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">1. Agreement to Terms</h2>
          <p className="leading-relaxed">
            By accessing or using the SkillUp Learn website and our digital platform, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree with any part of these terms, you are prohibited from using or accessing this site.
          </p>
        </section>

        {/* Section 2 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">2. Intellectual Property Rights</h2>
          <p className="leading-relaxed mb-4">
            Unless otherwise indicated, the Site and all its content—including source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics (collectively, the "Content")—are owned or controlled by SkillUp Learn.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-400">
            <li>You may not copy, reproduce, aggregate, republish, upload, post, or distribute our free or premium educational content for commercial purposes without our express written permission.</li>
            <li>Premium resources (such as PDFs, notes, and cheat sheets) are licensed for your personal, non-commercial educational use only. Reselling or public distribution of these materials is strictly prohibited.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">3. User Accounts & Registration</h2>
          <p className="leading-relaxed mb-4">
            To access certain features of the platform (like tracking progress or purchasing premium notes), you may be required to register for an account. You agree to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-400">
            <li>Provide accurate, current, and complete registration information.</li>
            <li>Maintain the security of your password and identification.</li>
            <li>Accept full responsibility for all activities that occur under your account.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">4. Digital Products & Refund Policy</h2>
          <p className="leading-relaxed">
            Due to the nature of digital goods, any premium resources (PDFs, templates, digital notes) purchased on SkillUp Learn are generally non-refundable once downloaded. If you face any technical issues with your download or file corruption, please contact our support team within 7 days of purchase for a replacement or resolution.
          </p>
        </section>

        {/* Section 5 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">5. Disclaimer & Limitation of Liability</h2>
          <p className="leading-relaxed mb-4">
            The materials on SkillUp Learn's website are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties of merchantability or fitness for a particular purpose.
          </p>
          <p className="leading-relaxed">
            While our goal is to provide industry-standard education, we do not guarantee employment, job placements, or specific career outcomes as a result of using our tutorials or resources.
          </p>
        </section>

        {/* Section 6 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">6. Governing Law</h2>
          <p className="leading-relaxed">
            These terms and conditions are governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the courts in Sikar, Rajasthan, India.
          </p>
        </section>

        {/* Section 7 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">7. Contact Us</h2>
          <p className="leading-relaxed mb-6">
            If you have any questions or concerns regarding these Terms and Conditions, please reach out to us:
          </p>
          <div className="bg-[#0B0F17] border border-white/10 p-6 rounded-2xl">
            <p className="text-gray-400 mb-2">Legal & Support Email:</p>
            <a 
              href="mailto:wecarestickyspot@gmail.com" 
              className="text-[#4F9DDE] font-semibold text-lg hover:underline transition-all"
            >
              wecarestickyspot@gmail.com
            </a>
            <p className="text-gray-500 text-sm mt-4">
              SkillUp Learn<br />
              Sikar, Rajasthan, India
            </p>
          </div>
        </section>
        
        {/* Back to Home / Contact CTA */}
        <div className="pt-8 flex items-center justify-center gap-6">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            Return to Home
          </Link>
          <span className="text-white/20">|</span>
          <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
            Privacy Policy
          </Link>
        </div>

      </div>
    </main>
  );
}