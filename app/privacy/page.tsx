import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | SkillUp Learn",
  description: "Privacy Policy for SkillUp Learn. Understand how we collect, use, and protect your personal information on our digital learning platform.",
  keywords: ["Privacy Policy", "SkillUp Learn Data Privacy", "Terms and Privacy"],
};

export default function PrivacyPolicyPage() {
  const lastUpdated = "August 15, 2026";

  return (
    <main className="min-h-screen bg-[#0B0F17] text-gray-300 pt-20 pb-24 overflow-hidden">
      
      {/* 1. HEADER SECTION */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 pt-16 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#4F9DDE]/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        
        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck className="text-[#4F9DDE] w-8 h-8" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            Privacy <span className="text-[#4F9DDE]">Policy</span>
          </h1>
        </div>
        <p className="text-gray-400 text-lg">Last updated: {lastUpdated}</p>
      </div>

      {/* 2. POLICY CONTENT */}
      <div className="max-w-4xl mx-auto px-6 lg:px-8 mt-12 space-y-10">
        
        {/* Section 1 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
          <p className="leading-relaxed mb-4">
            Welcome to SkillUp Learn. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
          </p>
          <p className="leading-relaxed">
            By accessing or using our platform, you agree to the collection and use of information in accordance with this Privacy Policy.
          </p>
        </section>

        {/* Section 2 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">2. The Data We Collect About You</h2>
          <p className="leading-relaxed mb-4">
            We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-400">
            <li><strong className="text-gray-300">Identity Data:</strong> includes first name, last name, username or similar identifier.</li>
            <li><strong className="text-gray-300">Contact Data:</strong> includes email address and optionally, telephone numbers.</li>
            <li><strong className="text-gray-300">Technical Data:</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, operating system and platform.</li>
            <li><strong className="text-gray-300">Usage Data:</strong> includes information about how you use our website, tutorials, and premium resources.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Data</h2>
          <p className="leading-relaxed mb-4">
            We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-400">
            <li>To register you as a new user on our platform.</li>
            <li>To provide you with access to our free educational content and manage your premium resource downloads.</li>
            <li>To manage our relationship with you, including notifying you about changes to our terms or privacy policy.</li>
            <li>To administer and protect our business and this website (including troubleshooting, data analysis, testing, and system maintenance).</li>
            <li>To use data analytics to improve our website, content, marketing, and user experience.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">4. Cookies and Tracking Technologies</h2>
          <p className="leading-relaxed">
            We use cookies and similar tracking technologies to track the activity on our platform and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our website securely (like logging into your account).
          </p>
        </section>

        {/* Section 5 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">5. Data Security</h2>
          <p className="leading-relaxed">
            We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way, altered, or disclosed. For instance, user passwords are encrypted using secure hashing algorithms before being stored in our database. However, please remember that no method of transmission over the internet, or method of electronic storage, is 100% secure.
          </p>
        </section>

        {/* Section 6 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">6. Third-Party Links</h2>
          <p className="leading-relaxed">
            This website may include links to third-party websites, plug-ins, and applications. Clicking on those links or enabling those connections may allow third parties to collect or share data about you. We do not control these third-party websites and are not responsible for their privacy statements.
          </p>
        </section>

        {/* Section 7 */}
        <section className="bg-[#131A29] p-8 md:p-10 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-4">7. Contact Us</h2>
          <p className="leading-relaxed mb-6">
            If you have any questions about this Privacy Policy, or if you would like to exercise your data protection rights, please do not hesitate to contact us.
          </p>
          <div className="bg-[#0B0F17] border border-white/10 p-6 rounded-2xl">
            <p className="text-gray-400 mb-2">Email address:</p>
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
          <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
            Contact Support
          </Link>
        </div>

      </div>
    </main>
  );
}