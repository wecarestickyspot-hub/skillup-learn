export interface CategoryMeta {
  icon: string;
  textColor: string;
  bgLight: string;
  hoverBorder: string;
  hoverText: string;
  shadow: string;
  desc: string;
}

export const categoriesMeta: Record<string, CategoryMeta> = {
  "HTML": { icon: "🌐", textColor: "text-[#E96D3F]", bgLight: "bg-[#E96D3F]/10", hoverBorder: "hover:border-[#E96D3F]/50", hoverText: "group-hover:text-[#E96D3F]", shadow: "hover:shadow-[0_0_20px_rgba(233,109,63,0.15)]", desc: "Web building blocks" },
  "CSS": { icon: "🎨", textColor: "text-[#3F82BF]", bgLight: "bg-[#3F82BF]/10", hoverBorder: "hover:border-[#3F82BF]/50", hoverText: "group-hover:text-[#3F82BF]", shadow: "hover:shadow-[0_0_20px_rgba(63,130,191,0.15)]", desc: "Styling & Design" },
  "JavaScript": { icon: "⚡", textColor: "text-[#F7DF1E]", bgLight: "bg-[#F7DF1E]/10", hoverBorder: "hover:border-[#F7DF1E]/50", hoverText: "group-hover:text-[#F7DF1E]", shadow: "hover:shadow-[0_0_20px_rgba(247,223,30,0.15)]", desc: "Interactive logic" },
  "Python": { icon: "🐍", textColor: "text-[#3776AB]", bgLight: "bg-[#3776AB]/10", hoverBorder: "hover:border-[#3776AB]/50", hoverText: "group-hover:text-[#3776AB]", shadow: "hover:shadow-[0_0_20px_rgba(55,118,171,0.15)]", desc: "Core programming" },
  "SQL": { icon: "🗄️", textColor: "text-[#00758F]", bgLight: "bg-[#00758F]/10", hoverBorder: "hover:border-[#00758F]/50", hoverText: "group-hover:text-[#00758F]", shadow: "hover:shadow-[0_0_20px_rgba(0,117,143,0.15)]", desc: "Database management" },
  "Data Science": { icon: "🧠", textColor: "text-purple-400", bgLight: "bg-purple-400/10", hoverBorder: "hover:border-purple-400/50", hoverText: "group-hover:text-purple-400", shadow: "hover:shadow-[0_0_20px_rgba(192,132,252,0.15)]", desc: "AI & ML Basics" },
  "Pandas": { icon: "🐼", textColor: "text-[#E96D3F]", bgLight: "bg-[#E96D3F]/10", hoverBorder: "hover:border-[#E96D3F]/50", hoverText: "group-hover:text-[#E96D3F]", shadow: "hover:shadow-[0_0_20px_rgba(233,109,63,0.15)]", desc: "Data manipulation" },
  "Matplotlib": { icon: "📊", textColor: "text-emerald-400", bgLight: "bg-emerald-400/10", hoverBorder: "hover:border-emerald-400/50", hoverText: "group-hover:text-emerald-400", shadow: "hover:shadow-[0_0_20px_rgba(52,211,153,0.15)]", desc: "Data visualization" },
  "Math for ML": { icon: "📐", textColor: "text-blue-400", bgLight: "bg-blue-400/10", hoverBorder: "hover:border-blue-400/50", hoverText: "group-hover:text-blue-400", shadow: "hover:shadow-[0_0_20px_rgba(96,165,250,0.15)]", desc: "Statistics & Algebra" },
};