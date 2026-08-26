"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Sparkles, Eye, Clock } from "lucide-react";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  category: string;
  isPublished: boolean;
  isAiDraft: boolean;
  views: number;
  updatedAt: string;
};

export default function AdminBlogList() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | "PUBLISHED" | "DRAFT" | "AI">("ALL");
  const [isLoading, setIsLoading] = useState(true);

  // API se data fetch kar rahe hain (Drafts include karke)
  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/blogs?includeDrafts=true");
      if (res.ok) {
        const data = await res.json();
        setBlogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch blogs", error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteBlog = async (slug: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    
    const res = await fetch(`/api/blogs/${slug}`, { method: "DELETE" });
    if (res.ok) {
      setBlogs(blogs.filter((b) => b.slug !== slug));
    }
  };

  // Tabs filtering logic
  const filteredBlogs = blogs.filter((blog) => {
    if (activeTab === "PUBLISHED") return blog.isPublished;
    if (activeTab === "DRAFT") return !blog.isPublished && !blog.isAiDraft;
    if (activeTab === "AI") return blog.isAiDraft;
    return true; // "ALL"
  });

  return (
    <div className="p-6 md:p-10 text-white min-h-screen bg-[#0B0F17]">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Blog Management</h1>
            <p className="text-gray-400 mt-1">Create, edit, and manage your articles.</p>
          </div>
          <Link 
            href="/admin/blog/create" 
            className="bg-[#4F9DDE] text-[#0B0F17] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-[#3a86c7] transition-all"
          >
            <Plus className="w-5 h-5" /> New Blog Post
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 border-b border-white/10 pb-2 overflow-x-auto">
          {["ALL", "PUBLISHED", "DRAFT", "AI"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-t-lg font-medium transition-all ${
                activeTab === tab 
                  ? "border-b-2 border-[#4F9DDE] text-[#4F9DDE]" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab === "AI" ? "AI Drafts" : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Blog Table/List */}
        <div className="bg-[#131A29] rounded-2xl border border-white/5 overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-gray-400">Loading blogs...</div>
          ) : filteredBlogs.length === 0 ? (
            <div className="p-10 text-center text-gray-400">No posts found in this category.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0B0F17]/50 border-b border-white/10 text-gray-400 text-sm">
                    <th className="p-4 font-medium">Title & Category</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Stats</th>
                    <th className="p-4 font-medium">Last Updated</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBlogs.map((blog) => (
                    <tr key={blog.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                      <td className="p-4">
                        <div className="font-bold text-white mb-1">{blog.title}</div>
                        <div className="text-xs text-gray-400">{blog.category}</div>
                      </td>
                      <td className="p-4">
                        {/* Status Badges exactly as per your spec */}
                        {blog.isPublished ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1A3A2C] text-[#3FBF7F]">
                            Published
                          </span>
                        ) : blog.isAiDraft ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#B57BEE]/20 text-[#B57BEE] flex items-center gap-1 w-max">
                            <Sparkles className="w-3 h-3" /> AI Draft
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#3A3420] text-[#F4C542]">
                            Draft
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-gray-400 flex items-center gap-1">
                        <Eye className="w-4 h-4" /> {blog.views}
                      </td>
                      <td className="p-4 text-sm text-gray-400">
                        {new Date(blog.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right space-x-3">
                        <Link href={`/admin/blog/edit/${blog.slug}`} className="text-gray-400 hover:text-[#4F9DDE] transition-colors inline-block">
                          <Edit className="w-5 h-5" />
                        </Link>
                        <button onClick={() => deleteBlog(blog.slug)} className="text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}