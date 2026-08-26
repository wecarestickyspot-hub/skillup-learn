"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Save, Globe, AlertTriangle } from "lucide-react";
import MarkdownEditor from "@/components/admin/MarkdownEditor"; 
import ImageUpload from "@/components/admin/ImageUpload";
import { BLOG_CATEGORIES } from "@/lib/blog/categories";

export default function EditBlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  
  // Unwrap promise params in Next.js 16 Client Component
  const { slug: initialSlug } = use(params);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Edit page par slug hamesha 'edited' manenge taaki title change hone par slug auto-update na ho jaye
  const [isSlugEdited, setIsSlugEdited] = useState(true); 
  const [status, setStatus] = useState<"unsaved" | "saving" | "saved" | "published">("saved");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: "Data Science",
    excerpt: "",
    content: "",
    coverImage: "",
    metaTitle: "",
    metaDescription: "",
  });

  // Fetch existing blog data on load
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await fetch(`/api/blogs/${initialSlug}`);
        if (!res.ok) {
          alert("Blog not found!");
          router.push("/admin/blog");
          return;
        }
        const data = await res.json();
        setFormData({
          title: data.title,
          slug: data.slug,
          category: data.category,
          excerpt: data.excerpt,
          content: data.content,
          coverImage: data.coverImage || "",
          metaTitle: data.metaTitle || "",
          metaDescription: data.metaDescription || "",
        });
      } catch (error) {
        console.error("Failed to load blog:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlog();
  }, [initialSlug, router]);

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData((prev) => ({
      ...prev,
      title,
      slug: isSlugEdited ? prev.slug : generateSlug(title),
    }));
    setStatus("unsaved");
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSlugEdited(true);
    setFormData((prev) => ({
      ...prev,
      slug: generateSlug(e.target.value),
    }));
    setStatus("unsaved");
  };

  const handleSave = async (publish: boolean) => {
    if (formData.content.trim().length < 20) {
      alert("Please write at least 20 characters of content.");
      return;
    }
    
    if (publish) {
      if (formData.metaTitle.trim().length === 0) {
        alert("Please add a Meta Title before publishing.");
        return;
      }
      if (formData.metaDescription.trim().length === 0) {
        alert("Please add a Meta Description before publishing.");
        return;
      }
    }

    setIsSubmitting(true);
    setStatus("saving");

    try {
      const payload = {
        ...formData,
        action: publish ? "publish" : "draft",
      };
      
      // Changed to PUT and pointing to specific slug
      const res = await fetch(`/api/blogs/${initialSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 409) {
        alert("This URL slug already exists. Please choose another slug.");
        setStatus("unsaved");
        return;
      }

      if (res.ok) {
        setStatus(publish ? "published" : "saved");
        alert(publish ? "✓ Blog Published Successfully!" : "✓ Post Updated!");
        
        // Agar slug change kiya gaya hai, toh naye page URL par replace karo
        if (formData.slug !== initialSlug) {
          router.replace(`/admin/blog/edit/${formData.slug}`);
        }
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error || "Failed to update"}`);
        setStatus("unsaved");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong while updating!");
      setStatus("unsaved");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center text-gray-400">Loading editor...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white flex flex-col md:flex-row">
      
      {/* LEFT PANEL: Metadata & Settings */}
      <div className="w-full md:w-1/3 border-r border-white/10 bg-[#131A29] p-6 overflow-y-auto h-screen hidden-scrollbar">
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-1">Edit Post</h2>
          <p className="text-xs text-gray-400">Update blog metadata</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1">Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={handleTitleChange}
              className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2.5 text-sm focus:border-[#4F9DDE] outline-none" 
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 flex items-center justify-between mb-1">
              <span>URL Slug</span>
              {formData.slug !== initialSlug && (
                <span className="text-[#F4C542] text-[10px] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> SEO Warning
                </span>
              )}
            </label>
            <input 
              type="text"
              value={formData.slug}
              onChange={handleSlugChange}
              className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2.5 text-sm focus:border-[#4F9DDE] outline-none text-gray-400" 
            />
            {formData.slug !== initialSlug && (
              <p className="text-[11px] text-gray-500 mt-1">Changing this will break existing links.</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1">Category</label>
            <select 
              value={formData.category}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, category: e.target.value }));
                setStatus("unsaved");
              }}
              className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2.5 text-sm outline-none"
            >
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 flex justify-between mb-1">
              <span>Excerpt</span>
              <span className="text-xs text-gray-500">{formData.excerpt.length}/250</span>
            </label>
            <textarea 
              maxLength={250}
              rows={3}
              value={formData.excerpt}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, excerpt: e.target.value }));
                setStatus("unsaved");
              }}
              className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2.5 text-sm focus:border-[#4F9DDE] outline-none resize-none" 
            />
          </div>

          <div>
             <label className="text-sm font-medium text-gray-300 block mb-2">Cover Image</label>
             <ImageUpload 
               value={formData.coverImage} 
               onChange={(url: string) => {
                 setFormData((prev) => ({ ...prev, coverImage: url }));
                 setStatus("unsaved");
               }} 
             />
          </div>

          <div className="pt-4 border-t border-white/10">
            <h3 className="text-sm font-bold text-gray-300 mb-3">SEO Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300 flex justify-between mb-1">
                  <span>Meta Title</span>
                  <span className="text-xs text-gray-500">{formData.metaTitle.length}/60</span>
                </label>
                <input 
                  type="text"
                  maxLength={60}
                  value={formData.metaTitle}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, metaTitle: e.target.value }));
                    setStatus("unsaved");
                  }}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2 text-sm outline-none" 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300 flex justify-between mb-1">
                  <span>Meta Description</span>
                  <span className="text-xs text-gray-500">{formData.metaDescription.length}/160</span>
                </label>
                <textarea 
                  maxLength={160}
                  rows={2}
                  value={formData.metaDescription}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, metaDescription: e.target.value }));
                    setStatus("unsaved");
                  }}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-lg p-2 text-sm outline-none resize-none" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Markdown Editor & Top Bar */}
      <div className="w-full md:w-2/3 h-screen flex flex-col">
        
        {/* Top Action Bar */}
        <div className="h-16 border-b border-white/10 bg-[#131A29] flex items-center justify-between px-6 shrink-0">
          <div className="text-sm text-gray-400">
            Status: 
            <span className={`ml-2 font-bold ${
              status === "unsaved" ? "text-[#F4C542]" :
              status === "saving" ? "text-gray-300" :
              "text-[#3FBF7F]"
            }`}>
              {status === "unsaved" ? "Unsaved Changes" : 
               status === "saving" ? "Saving..." : 
               status === "published" ? "Published" : "Up to date"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => handleSave(false)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#2A303C] hover:bg-[#343B49] text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> 
              {isSubmitting && status === "saving" ? "Saving..." : "Update Draft"}
            </button>
            <button 
              onClick={() => handleSave(true)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#4F9DDE] hover:bg-[#3a86c7] text-[#0B0F17] rounded-lg text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Globe className="w-4 h-4" /> 
              {isSubmitting && status === "saving" ? "Publishing..." : "Update & Publish"}
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-hidden bg-[#0B0F17]">
           <MarkdownEditor 
             value={formData.content} 
             onChange={(content: string) => {
               setFormData((prev) => ({ ...prev, content }));
               setStatus("unsaved");
             }} 
           />
        </div>

      </div>
    </div>
  );
}