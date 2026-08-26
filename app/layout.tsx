import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";

// Font optimization
const inter = Inter({ subsets: ["latin"] });

// ✅ FIX 1 & Advanced SEO: Robust Metadata Configuration
export const metadata: Metadata = {
  title: {
    default: "SkillUp Learn Learning Hub | Hindi & Hinglish Tutorials",
    template: "%s | SkillUp Learn Learning Hub", // Automatically appends this to child page titles
  },
  // ✅ FIX 1: Broader description covering all key tracks
  description: "Master HTML, CSS, JavaScript, Python, SQL, Data Science, Power BI, and Cyber Security through practical Hindi and Hinglish tutorials.",
  keywords: [
    "Web Development", 
    "Python Tutorial Hindi", 
    "Data Science", 
    "Cyber Security", 
    "Learn SQL", 
    "Programming in Hinglish", 
    "SkillUp Learn"
  ],
  authors: [{ name: "SkillUp Learn Team" }], // Change to your actual name or brand
  robots: {
    index: true,
    follow: true,
  },
  // OpenGraph for rich previews on WhatsApp, LinkedIn, Facebook
  openGraph: {
    title: "SkillUp Learn Learning Hub",
    description: "Master modern  skills with premium courses in Hindi and Hinglish.",
    url: "https://yourdomain.com", // TODO: Replace with your actual domain
    siteName: "SkillUp Learn Learning Hub",
    locale: "en_IN",
    type: "website",
  },
  // Twitter cards for Twitter sharing
  twitter: {
    card: "summary_large_image",
    title: "SkillUp Learn Learning Hub",
    description: "Master modern  skills with premium courses in Hindi and Hinglish.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* ✅ FIX 3: Changed to 'en-IN' for better regional SEO signal for Indian/Hinglish content */}
      <html lang="en-IN">
        <body className={`${inter.className} flex flex-col min-h-screen pt-20 bg-[#0B0F17] text-white`}>
          {/* ✅ FIX 4 & 6: Clean AuthProvider Wrap */}
          <AuthProvider>
            <Navbar />
            
            {/* Main Content Area */}
            <main className="flex-grow">
              {children}
            </main>
            
            <Footer />
          </AuthProvider>
        </body>
      </html>
    </>
  );
}