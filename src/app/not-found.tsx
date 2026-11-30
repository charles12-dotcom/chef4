import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#F1E9DF] flex items-center justify-center mx-auto">
          <Search className="w-8 h-8 text-[#77736D]" />
        </div>
        <h1 className="text-2xl font-bold text-[#292725]">Page not found</h1>
        <p className="text-[#77736D] leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="flex items-center gap-2 bg-[#E86F45] text-white px-5 py-3 rounded-2xl font-semibold hover:bg-[#D65A3A] transition-colors"
          >
            <Home className="w-5 h-5" />
            Go home
          </Link>
          <Link
            href="/search"
            className="flex items-center gap-2 bg-white text-[#292725] border border-[#E8E0D5] px-5 py-3 rounded-2xl font-semibold hover:bg-[#F1E9DF] transition-colors"
          >
            <Search className="w-5 h-5" />
            Search
          </Link>
        </div>
      </div>
    </div>
  );
}