import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-darkBg border-t border-glassBorder pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Section: 4 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Column 1: Brand */}
          <div className="flex flex-col">
            <Link href="/" className="text-2xl font-extrabold tracking-wider">
              <span className="text-white">SkillUp</span>{" "}
              <span className="text-[#E96D3F]">Learn</span>
            </Link>
            <p className="text-text-muted text-sm leading-relaxed mb-6">
              Empowering careers with advanced  skills. Practical, project-based learning for the next generation of innovators.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold mb-4 tracking-wider uppercase text-sm">Explore</h3>
            <ul className="space-y-3 text-sm text-text-muted">
              <li><Link href="/topics" className="hover:text-primaryNeon transition-colors">Topics Library</Link></li>
              <li><Link href="/leaderboard" className="hover:text-primaryNeon transition-colors">Leaderboard</Link></li>
              <li><Link href="/blog" className="hover:text-primaryNeon transition-colors"> Blog</Link></li>
            </ul>
          </div>

          {/* Column 3: Top Categories */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold mb-4 tracking-wider uppercase text-sm">Top Tracks</h3>
            <ul className="space-y-3 text-sm text-text-muted">
              <li><Link href="/topics/html" className="hover:text-primaryNeon transition-colors">HTML & Web Basics</Link></li>
              <li><Link href="/topics/css" className="hover:text-primaryNeon transition-colors">CSS & Styling</Link></li>
              <li><Link href="/topics/javascript" className="hover:text-primaryNeon transition-colors">JavaScript</Link></li>
              <li><Link href="/topics/python" className="hover:text-primaryNeon transition-colors">Python</Link></li>
              <li><Link href="/topics/sql" className="hover:text-primaryNeon transition-colors">SQL & Databases</Link></li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="flex flex-col">
            <h3 className="text-white font-bold mb-4 tracking-wider uppercase text-sm">Support</h3>
            <ul className="space-y-3 text-sm text-text-muted">
              <li><Link href="/about" className="hover:text-primaryNeon transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-primaryNeon transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-primaryNeon transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-primaryNeon transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Badge */}
        <div className="border-t border-glassBorder pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-text-muted text-xs text-center md:text-left">
            &copy; {new Date().getFullYear()} <span className="text-white font-medium">SkillUp</span> <span className="text-[#E96D3F] font-medium">Learn</span> Platform. All rights reserved.
          </p>
          <p className="text-text-muted text-xs font-medium flex items-center gap-1">
            Made with <span className="text-[#E85D5D]">♥</span> in Sikar, India
          </p>
        </div>

      </div>
    </footer>
  );
}