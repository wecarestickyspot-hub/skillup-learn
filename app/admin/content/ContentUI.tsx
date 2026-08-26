"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, Clock, BookOpen, Upload, HelpCircle } from "lucide-react";
import BulkUploadModal from "@/components/admin/BulkUploadModal"; 
import { CATEGORIES, Category } from "@/lib/constants/categories";

export type TopicData = {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  category: Category; // ✅ FIX 2: Strict category type
};

export default function ContentUI({ initialTopics }: { initialTopics: TopicData[] }) {
  const router = useRouter();
  
  const [activeCategory, setActiveCategory] = useState<Category>(CATEGORIES[0]);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false); 
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // ✅ FIX 4: Ref array for managing timeout cleanups
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Cleanup timeout on component unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const filteredTopics = initialTopics.filter(t => t.category === activeCategory);

  const handleDelete = async (id: string, title: string) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${title}" permanently?`);
    if (!confirmDelete) return;

    setIsDeleting(id);
    setErrorMessage(null);
    setSuccessMessage(null);
    
    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete topic.");
      }

      setSuccessMessage("Topic deleted successfully!");
      
      // ✅ FIX 4: Store timeout ID in ref for safe cleanup
      timeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
        router.refresh();
      }, 2000);
      
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong!"
      );
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="flex h-screen bg-[#0B0F17] text-white overflow-hidden">
      <BulkUploadModal isOpen={isBulkUploadOpen} onClose={() => setIsBulkUploadOpen(false)} />
      
      <aside className="w-72 bg-[#131A29]/80 border-r border-white/10 flex flex-col backdrop-blur-md shrink-0">
        <div className="p-6 border-b border-white/15 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#E96D3F]/10 text-[#E96D3F] border border-[#E96D3F]/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Content Library</h2>
            <p className="text-xs text-gray-400">Curriculum Management</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            const count = initialTopics.filter(t => t.category === cat).length;
            
            return (
              <button
                key={cat}
                // ✅ FIX 3: Removed unnecessary 'as Category' since cat is already typed
                onClick={() => setActiveCategory(cat)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all font-semibold flex items-center justify-between ${
                  isActive 
                    ? "bg-[#E96D3F] text-[#0B0F17] shadow-[0_0_20px_rgba(233,109,63,0.3)] font-black" 
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="truncate">{cat} Track</span>
                <span className={`text-xs px-2 py-0.5 rounded-md ml-2 shrink-0 ${isActive ? "bg-[#0B0F17]/20 text-[#0B0F17]" : "bg-white/5 text-gray-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col relative z-0 overflow-hidden bg-[#0B0F17]">
        <header className="p-6 md:p-8 border-b border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#131A29]/40 backdrop-blur-md">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">{activeCategory} Topics</h1>
            <p className="text-gray-400 text-sm mt-0.5">Manage and edit your lessons securely.</p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button 
              onClick={() => setIsBulkUploadOpen(true)} 
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/5 transition-all text-sm font-bold bg-[#131A29]"
            >
              <Upload className="w-4 h-4 text-[#E96D3F]" /> Bulk Upload (CSV)
            </button>
            
            <Link 
              href="/admin/content/new" 
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#E96D3F] text-[#0B0F17] px-5 py-2.5 rounded-xl text-sm font-black hover:shadow-[0_0_20px_rgba(233,109,63,0.4)] transition-all"
            >
              <Plus className="w-5 h-5" /> Add New Topic
            </Link>
          </div>
        </header>

        {errorMessage && (
          <div className="bg-red-500/10 border-b border-red-500/20 px-6 py-2.5 text-sm text-red-400 font-medium">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="bg-green-500/10 border-b border-green-500/20 px-6 py-2.5 text-sm text-green-400 font-medium">
            {successMessage}
          </div>
        )}

        <div className="p-6 md:p-8 flex-1 overflow-y-auto custom-scrollbar">
          <div className="bg-[#131A29] border border-white/10 rounded-2xl overflow-hidden shadow-2xl overflow-x-auto">
            <div className="min-w-[800px]">
              
              <div className="grid grid-cols-12 gap-4 p-4 md:p-5 border-b border-white/10 text-xs font-bold text-gray-400 uppercase tracking-wider bg-[#0B0F17]/60">
                <div className="col-span-5 pl-4">Topic Title</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Last Edited</div>
                <div className="col-span-3 text-right pr-4">Actions</div>
              </div>

              <div className="divide-y divide-white/5">
                {filteredTopics.length === 0 ? (
                  <div className="p-16 text-center text-gray-500 flex flex-col items-center justify-center">
                    <BookOpen className="w-10 h-10 mb-3 opacity-30 text-[#E96D3F]" />
                    <p className="text-base font-bold text-gray-300">No topics found in this category.</p>
                    <p className="text-xs text-gray-500 mt-1">Click "Add New Topic" above to create your first lesson.</p>
                  </div>
                ) : (
                  filteredTopics.map((topic) => (
                    <div key={topic.id} className="grid grid-cols-12 gap-4 p-4 md:p-5 items-center hover:bg-white/[0.02] transition-colors group">
                      
                      <div className="col-span-5 font-bold text-white pl-4">
                        <Link 
                          href={`/topic/${topic.slug}`} 
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#E96D3F] transition-colors flex items-center gap-1.5 truncate"
                          title="View on Frontend"
                        >
                          {topic.title} <span className="text-xs opacity-50">↗</span>
                        </Link>
                      </div>
                      
                      <div className="col-span-2">
                        {topic.isPublished ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-[#1A3A2C] text-[#3FBF7F] border border-[#3FBF7F]/20 uppercase tracking-wider">
                            ● Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                            <Clock className="w-3.5 h-3.5" /> Draft
                          </span>
                        )}
                      </div>
                      
                      <div className="col-span-2 text-sm text-gray-400 font-medium">
                        {new Date(topic.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                      
                      <div className="col-span-3 flex items-center justify-end gap-2 pr-4">
                        <Link 
                          href={`/admin/content/${topic.id}/quiz`} 
                          className="p-2 rounded-lg bg-amber-500/10 text-amber-400 hover:text-white hover:bg-amber-500/20 transition-colors" 
                          title="Manage Quiz"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </Link>

                        <Link 
                          href={`/admin/content/${topic.id}`} 
                          className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors" 
                          title="Edit Lesson"
                        >
                          <Edit2 className="w-4 h-4 text-[#E96D3F]" />
                        </Link>
                        
                        <button 
                          onClick={() => handleDelete(topic.id, topic.title)}
                          disabled={isDeleting === topic.id}
                          className={`p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors ${isDeleting === topic.id ? "opacity-50" : ""}`} 
                          title="Delete Lesson"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}