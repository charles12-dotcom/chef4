"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CHEF4Store } from "@/lib/CHEF4-store";
import { Home, Compass, Clock, User } from "lucide-react";

type BottomNavProps = {
  activeOrder?: boolean;
};

export function BottomNav({ activeOrder = false }: BottomNavProps) {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/search", label: "Explore", icon: Compass },
    { href: "/orders", label: "Orders", icon: Clock, badge: activeOrder },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#E8E6E1] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      role="navigation"
      aria-label="Primary navigation"
    >
      <div className="grid grid-cols-4 h-[64px]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex flex-col items-center justify-center gap-1 px-2 min-h-[48px] min-w-[48px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2`}
              aria-current={isActive ? "page" : undefined}
            >
              <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[20px] h-[3px] rounded-b transition-colors ${
                isActive ? "bg-[#1B4332]" : "bg-transparent"
              }`} />
              <Icon
                className={`w-6 h-6 transition-colors ${
                  isActive ? "text-[#1B4332]" : "text-[#5C5C57]"
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className={`text-[11px] font-medium transition-colors ${
                isActive ? "text-[#1B4332]" : "text-[#5C5C57]"
              }`}>
                {tab.label}
              </span>
              {tab.badge && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E07A5F]" aria-label="Active order" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;