import Link from "next/link";

export default function Hero() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative mt-10">
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-[#E96D3F]/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-sm font-semibold text-gray-300 shadow-sm">
        🚀 India's Most Interactive  Platform
      </div>
      
      <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight leading-tight text-white">
        Sikho, Dekho, Samjho <br/> 
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E96D3F] to-amber-500">
          Interactive Data Skills
        </span>
      </h1>
      
      <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
        Sirf theory nahi, practical seekho. Hindi me concepts samjho aur browser me hi code run karke dekho. Zero se Job-ready banne ka complete raasta.
      </p>
      
      <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
        <Link href="/topics" className="bg-[#E96D3F] text-[#0B0F17] font-extrabold text-lg py-4 px-10 rounded-full hover:shadow-[0_0_25px_rgba(233,109,63,0.5)] transition-all duration-300 transform hover:-translate-y-1">
          Start Learning Free
        </Link>
        <Link href="/topics" className="border border-white/10 bg-white/5 text-white font-bold text-lg py-4 px-10 rounded-full hover:bg-white/10 transition-all duration-300">
          Explore Library
        </Link>
      </div>
      
      <div className="mt-10 flex items-center justify-center space-x-4 text-gray-400 text-sm">
        <div className="flex -space-x-2">
          {[1,2,3,4].map((i) => (
            <div key={i} className="w-8 h-8 rounded-full bg-gray-800 border-2 border-[#0B0F17] flex items-center justify-center text-xs">👤</div>
          ))}
        </div>
        <p>Join our <strong className="text-white">growing community</strong> of  learners</p>
      </div>
    </section>
  );
}