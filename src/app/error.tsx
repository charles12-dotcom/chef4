"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Home, AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8 text-rose-600" />
        </div>
        <h1 className="text-2xl font-bold text-[#292725]">Something went wrong</h1>
        <p className="text-[#77736D] leading-relaxed">
          We encountered an unexpected error. Our team has been notified.
        </p>
        {error.digest && (
          <p className="text-xs font-mono text-[#E8E0D5] bg-[#F1E9DF] px-3 py-2 rounded-xl">
            Error ID: {error.digest}
          </p>
        )}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={reset}
            className="flex items-center gap-2 bg-[#E86F45] text-white px-5 py-3 rounded-2xl font-semibold hover:bg-[#D65A3A] transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
            Try again
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 bg-white text-[#292725] border border-[#E8E0D5] px-5 py-3 rounded-2xl font-semibold hover:bg-[#F1E9DF] transition-colors"
          >
            <Home className="w-5 h-5" />
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}