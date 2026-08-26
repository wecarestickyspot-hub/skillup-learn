"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { Sandpack } from "@codesandbox/sandpack-react";
import { AlertCircle } from "lucide-react";

// ✅ FIX 5: Component-Level Error Boundary
// Prevents a malformed code snippet from crashing the entire lesson page.
class EditorErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("LiveEditor Sandpack Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="my-8 p-6 bg-sys-error/10 border border-sys-error/30 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-sys-error shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sys-error font-bold text-sm">Editor Failed to Load</h4>
            <p className="text-text-muted text-xs mt-1">There was an issue rendering this code playground. Please continue with the lesson text.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface LiveEditorProps {
  code: string;
  template?: "vanilla" | "react" | "vanilla-ts";
}

export default function LiveEditor({ code, template = "vanilla" }: LiveEditorProps) {
  
  // ✅ FIX 1, 2 & 4: Dynamic Template Mapping
  // Ensures React templates get App.js, Vanilla TS gets index.ts, and standard HTML gets index.html
  const getFiles = () => {
    switch (template) {
      case "react":
        return { "/App.js": code };
      case "vanilla-ts":
        return { "/index.ts": code };
      case "vanilla":
      default:
        return { "/index.html": code };
    }
  };

  return (
    <EditorErrorBoundary>
      <div className="my-8 rounded-xl overflow-hidden border border-glassBorder shadow-2xl relative z-10">
        
        {/* ✅ Security Note (FIX 3): 
            Sandpack automatically runs in an isolated iframe. 
            However, ensure CMS Authors never paste API keys or private env variables 
            into the 'code' prop, as this is fully visible and executable by the user. 
        */}
        
        <Sandpack 
          template={template}
          theme="dark"
          files={getFiles()}
          options={{
            showNavigator: false,
            showTabs: true,
            editorHeight: 400,
            wrapContent: true,
            // Optimization: Load the bundler lazily only when the user scrolls near it
            initMode: "lazy"
          }}
        />
      </div>
    </EditorErrorBoundary>
  );
}