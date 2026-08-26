"use client";

import { useState, useEffect } from "react";
import { UploadCloud, FileText, AlertCircle, CheckCircle2, X, Loader2, Download } from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface PreviewRow {
  rowNum: number;
  title: string;
  isValid: boolean;
  error?: string;
}

export default function BulkUploadModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  
  // New States for Functional Upload
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [previewData, setPreviewData] = useState<PreviewRow[]>([]);
  const [summary, setSummary] = useState({ total: 0, valid: 0, invalid: 0 });

  // ✅ FIX 9: Reset state when modal closes/opens
  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setIsDragging(false);
      setIsUploading(false);
      setUploadStatus(null);
      setPreviewData([]);
      setSummary({ total: 0, valid: 0, invalid: 0 });
    }
  }, [isOpen]);

  // ✅ FIX 5: Download Sample Template Action
  const downloadTemplate = () => {
   const csvContent = "title,slug,category,content,isPublished\nReact Hooks,react-hooks,React,Learn React Hooks,true\nPython Basics,python-basics,Python,Python fundamentals,true";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "topic_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ✅ FIX 3 & 4: Actual Client-Side Parsing & Validation
  const parseAndValidateFile = async (uploadedFile: File) => {
    try {
      const text = await uploadedFile.text();
      const rows: PreviewRow[] = [];
      let validCount = 0;
      let invalidCount = 0;

      if (uploadedFile.name.endsWith(".csv")) {
        const lines = text.split("\n").filter(line => line.trim() !== "");
        // Skip header (i=1)
        for (let i = 1; i < lines.length; i++) {
          const columns = lines[i].split(",");
          const title = columns[0]?.trim() || "Missing Title";
          const isValid = columns.length >= 3 && columns[0]?.trim() !== ""; // Basic check: Needs at least title, slug, category
          
          if (isValid) validCount++; else invalidCount++;
          
          // Limit preview array to 50 items to save memory
          if (i <= 50) {
            rows.push({
              rowNum: i + 1,
              title: title,
              isValid,
              error: isValid ? undefined : "Missing required columns",
            });
          }
        }
      } else if (uploadedFile.name.endsWith(".json")) {
        const data = JSON.parse(text);
        if (Array.isArray(data)) {
          data.forEach((item, index) => {
            const title = item.title || "Missing Title";
            const isValid = !!item.title && !!item.slug && !!item.category;
            
            if (isValid) validCount++; else invalidCount++;
            
            if (index < 50) {
              rows.push({
                rowNum: index + 1,
                title,
                isValid,
                error: isValid ? undefined : "Missing required fields",
              });
            }
          });
        }
      }

      setPreviewData(rows);
      setSummary({ total: validCount + invalidCount, valid: validCount, invalid: invalidCount });

    } catch (error) {
      setUploadStatus({ type: "error", message: "Failed to parse file. Ensure it is valid CSV/JSON." });
    }
  };

  // ✅ FIX 2 & 8: Centralized, Secure File Validation Handler
  const handleFile = (selectedFile: File) => {
    setUploadStatus(null); // Reset previous errors

    const validExtension = selectedFile.name.endsWith(".csv") || selectedFile.name.endsWith(".json");
    if (!validExtension) {
      setUploadStatus({ type: "error", message: "Only .csv or .json files are allowed." });
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setUploadStatus({ type: "error", message: "Maximum file size is 5MB." });
      return;
    }

    setFile(selectedFile);
    parseAndValidateFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // ✅ FIX 1 & 10: Actual Upload Function with Loading State
  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      // NOTE: Make sure to create this backend route!
      const res = await fetch("/api/admin/content/bulk-upload", {
        method: "POST",
        body: formData, // Sending FormData automatically sets multipart/form-data
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      // ✅ FIX 11: Success State
      setUploadStatus({ type: "success", message: `Successfully uploaded ${data.uploadedCount || summary.valid} topics.` });
      
      // Optionally close modal after success
      // setTimeout(() => onClose(), 2000); 

    } catch (error: any) {
      setUploadStatus({ type: "error", message: error.message || "Something went wrong during upload." });
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-base/80 backdrop-blur-sm p-4">
      <div className="bg-admin-card border border-admin-border w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-admin-border bg-admin-sidebar">
          <div>
            <h2 className="text-xl font-bold text-text-primary">Bulk Upload Topics</h2>
            <p className="text-sm text-text-muted mt-1">Import multiple lessons using a CSV or JSON file.</p>
          </div>
          {/* ✅ FIX 15: Accessibility label */}
          <button onClick={onClose} aria-label="Close Modal" className="text-text-muted hover:text-action-danger transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          
          <div className="flex justify-end mb-4">
            <button onClick={downloadTemplate} className="text-sm font-medium text-action-primary hover:underline flex items-center gap-2">
              <Download className="w-4 h-4" /> Download Sample Template
            </button>
          </div>

          {/* ✅ FIX 11: Alert Status Box */}
          {uploadStatus && (
            <div className={`p-4 rounded-xl mb-6 border flex items-start gap-3 ${
              uploadStatus.type === "success" 
                ? "bg-status-pubBg/20 border-status-pubBg text-status-pubText" 
                : "bg-status-errorBg/20 border-status-errorBg text-status-errorText"
            }`}>
              {uploadStatus.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
              <p className="font-medium text-sm">{uploadStatus.message}</p>
            </div>
          )}

          {!file ? (
            /* Drag & Drop Zone */
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-all ${
                isDragging ? "border-action-primary bg-action-primary/10" : "border-admin-border bg-admin-sidebar/50"
              }`}
            >
              <div className="w-16 h-16 bg-admin-hover rounded-full flex items-center justify-center mb-4">
                <UploadCloud className={`w-8 h-8 ${isDragging ? "text-action-primary" : "text-text-muted"}`} />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2">Drag file here or click to browse</h3>
              <p className="text-text-muted text-sm max-w-xs mb-6">
                Supports CSV or JSON files. Max file size: 5MB.
              </p>
              <input 
                type="file" 
                accept=".csv, .json" 
                className="hidden" 
                id="file-upload" 
                onChange={(e) => e.target.files && handleFile(e.target.files[0])} // ✅ Unified handler
              />
              <label 
                htmlFor="file-upload" 
                className="bg-admin-hover border border-admin-border text-text-primary px-6 py-2 rounded-lg font-medium cursor-pointer hover:border-text-muted transition-colors"
              >
                Browse Files
              </label>
            </div>
          ) : (
            /* Actual Data Preview State */
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-admin-sidebar border border-admin-border rounded-xl">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-action-primary" />
                  <div>
                    <p className="font-bold text-text-primary">{file.name}</p>
                    <p className="text-xs text-text-muted">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <button 
                  onClick={() => setFile(null)} 
                  disabled={isUploading}
                  className="text-text-muted hover:text-action-danger text-sm underline disabled:opacity-50"
                >
                  Change File
                </button>
              </div>

              {/* Dynamic Validation Summary */}
              {summary.total > 0 && (
                <div className={`p-4 rounded-xl border flex items-center gap-2 font-medium ${
                  summary.invalid > 0 ? "bg-status-errorBg/10 border-status-errorBg text-status-errorText" : "bg-status-pubBg/10 border-status-pubBg text-status-pubText"
                }`}>
                  {summary.invalid > 0 ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                  {summary.valid} topics ready, {summary.invalid} rows have errors.
                </div>
              )}

              {/* Real Preview Table */}
              {previewData.length > 0 && (
                <div className="border border-admin-border rounded-xl overflow-hidden text-sm">
                  <div className="grid grid-cols-12 gap-2 bg-admin-sidebar p-3 font-semibold text-text-muted border-b border-admin-border">
                    <div className="col-span-2 sm:col-span-1">Row</div>
                    <div className="col-span-6 sm:col-span-8">Title</div>
                    <div className="col-span-4 sm:col-span-3">Status</div>
                  </div>
                  <div className="divide-y divide-admin-border max-h-60 overflow-y-auto custom-scrollbar">
                    {previewData.map((row, idx) => (
                      <div key={idx} className={`grid grid-cols-12 gap-2 p-3 items-center ${row.isValid ? 'bg-admin-base' : 'bg-status-errorBg/10'}`}>
                        <div className="col-span-2 sm:col-span-1 text-text-muted">{row.rowNum}</div>
                        <div className="col-span-6 sm:col-span-8 text-text-primary truncate" title={row.title}>{row.title}</div>
                        <div className={`col-span-4 sm:col-span-3 flex items-center gap-1 ${row.isValid ? 'text-status-pubText' : 'text-status-errorText'}`} title={row.error}>
                          {row.isValid ? <><CheckCircle2 className="w-4 h-4 shrink-0"/> <span className="hidden sm:inline">Valid</span></> : <><AlertCircle className="w-4 h-4 shrink-0"/> <span className="truncate hidden sm:inline">{row.error}</span></>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-admin-border bg-admin-sidebar flex justify-end gap-3 shrink-0">
          <button 
            onClick={onClose} 
            disabled={isUploading}
            className="px-6 py-2 rounded-lg text-text-primary hover:bg-admin-hover border border-transparent hover:border-admin-border transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          
          <button 
            disabled={!file || isUploading || summary.valid === 0}
            onClick={handleUpload} // ✅ Action attached
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              (!file || isUploading || summary.valid === 0)
                ? "bg-admin-hover text-text-muted cursor-not-allowed"
                : "bg-action-primary text-admin-base hover:opacity-90 shadow-[0_0_15px_rgba(79,157,222,0.3)]"
            }`}
          >
            {isUploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              `Skip ${summary.invalid} Errors & Upload`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}