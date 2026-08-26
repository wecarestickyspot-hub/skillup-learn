import Link from "next/link";
import { categoriesMeta } from "@/constants/categories";

export default function CategoryGrid({ topicMap }: { topicMap: Record<string, string> }) {
  const getCategoryLink = (catName: string) => {
    const slug = topicMap[catName.toLowerCase()];
    return slug ? `/topic/${slug}` : `/topics`;
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="text-3xl font-extrabold text-white mb-10 text-center tracking-tight">Choose Your Track</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(categoriesMeta).map(([name, meta]) => {
          const targetUrl = getCategoryLink(name);

          return (
            <Link href={targetUrl} key={name} className={`bg-[#131A29]/70 border border-white/10 p-6 rounded-2xl flex items-start space-x-4 transition-all duration-300 group h-full ${meta.hoverBorder} ${meta.shadow}`}>
              <div className={`text-4xl ${meta.textColor} ${meta.bgLight} group-hover:scale-110 transition-transform duration-300 p-2 rounded-xl border border-white/5`}>
                {meta.icon}
              </div>
              <div>
                <h3 className={`text-xl font-bold text-white mb-1 transition-colors ${meta.hoverText}`}>
                  {name}
                </h3>
                <p className="text-sm text-gray-400">{meta.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}