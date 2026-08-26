"use client";

import { ImageIcon } from "lucide-react";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
}

export default function ImageUpload({
  value,
  onChange,
}: ImageUploadProps) {
  return (
    <div className="space-y-3">
      {/* Placeholder Upload Box */}
      <div
        className="
          border-2
          border-dashed
          border-white/10
          rounded-xl
          p-6
          bg-[#0B0F17]
          text-center
          flex
          flex-col
          items-center
          justify-center
        "
      >
        <ImageIcon className="w-8 h-8 mb-3 text-gray-500" />

        <p className="text-sm text-gray-400 font-medium">
          Cover image upload will be enabled soon.
        </p>

        <p className="text-xs text-gray-600 mt-1">
          UploadThing integration pending for Phase 2.
        </p>
      </div>

      {/* Debug view to show if a value somehow exists (e.g., editing an old post) */}
      {value && (
        <div className="text-xs text-gray-500 break-all bg-white/5 p-3 rounded-lg border border-white/10">
          <span className="font-semibold text-gray-400">Current image URL:</span>
          <br />
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-[#4F9DDE] hover:underline">
            {value}
          </a>
        </div>
      )}
    </div>
  );
}