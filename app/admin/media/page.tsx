"use client";

import { useState } from "react";
import Link from "next/link";
import { UploadDropzone } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { ArrowLeft, Image as ImageIcon, Copy, Check, Trash2 } from "lucide-react";

type MediaFile = {
  url: string;
  name: string;
};

export default function AdminMediaPage() {
  const [uploadedFiles, setUploadedFiles] = useState<MediaFile[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (url: string, index: number) => {
    const markdownTag = `![image](${url})`;
    navigator.clipboard.writeText(markdownTag);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="flex items-center justify-between bg-[#131A29]/80 border border-white/10 p-6 rounded-3xl backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                Media Library <ImageIcon className="w-7 h-7 text-[#4F9DDE]" />
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">Upload images & diagrams and copy markdown shortcuts instantly.</p>
            </div>
          </div>
        </div>

        {/* UPLOAD DROPZONE */}
        <div className="bg-[#131A29] border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h3 className="font-bold text-gray-300 mb-4">Upload New Assets</h3>
          <div className="border-2 border-dashed border-white/20 rounded-2xl p-6 bg-[#0B0F17]/50 flex flex-col items-center justify-center">
            <UploadDropzone<OurFileRouter, "mediaUploader">
              endpoint="mediaUploader"
              onClientUploadComplete={(res) => {
                if (res) {
                  const newItems = res.map(file => ({ url: file.url, name: file.name }));
                  setUploadedFiles(prev => [...prev, ...newItems]);
                  alert("Upload Completed Successfully!");
                }
              }}
              onUploadError={(error: Error) => {
                alert(`ERROR! ${error.message}`);
              }}
            />
          </div>
        </div>

        {/* GALLERY GRID */}
        <div className="bg-[#131A29] border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h3 className="font-bold text-gray-300 mb-6 flex items-center justify-between">
            <span>Uploaded Media Gallery</span>
            <span className="text-xs text-[#4F9DDE] bg-[#4F9DDE]/10 px-3 py-1 rounded-full border border-[#4F9DDE]/20">
              {uploadedFiles.length} Assets Stored
            </span>
          </h3>

          {uploadedFiles.length === 0 ? (
            <div className="text-center py-16 text-gray-500 border border-dashed border-white/5 rounded-2xl">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No media uploaded in this session yet.</p>
              <p className="text-xs text-gray-600 mt-1">Upload files above to see them appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="bg-[#0B0F17] border border-white/10 rounded-2xl overflow-hidden group shadow-lg flex flex-col">
                  <div className="h-40 w-full overflow-hidden bg-black/40 relative">
                    <img src={file.url} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <p className="text-xs text-gray-300 truncate font-mono">{file.name}</p>
                    
                    <button 
                      onClick={() => handleCopy(file.url, index)}
                      className="w-full bg-[#4F9DDE]/10 hover:bg-[#4F9DDE]/20 text-[#4F9DDE] border border-[#4F9DDE]/30 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      {copiedIndex === index ? (
                        <> <Check className="w-3.5 h-3.5" /> Copied Markdown! </>
                      ) : (
                        <> <Copy className="w-3.5 h-3.5" /> Copy Markdown Link </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}