"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-[#FFF9F0] text-[#292725] min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-rose-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#292725]">Something went wrong</h1>
          <p className="text-[#77736D] leading-relaxed">
            A critical error occurred. Please refresh the page or try again later.
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-[#E8E0D5] bg-[#F1E9DF] px-3 py-2 rounded-xl">
              Error ID: {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            className="bg-[#E86F45] text-white px-5 py-3 rounded-2xl font-semibold hover:bg-[#D65A3A] transition-colors"
          >
            Refresh page
          </button>
        </div>
      </body>
    </html>
  );
}