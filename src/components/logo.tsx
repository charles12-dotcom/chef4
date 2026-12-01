import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textClassName?: string;
}

export function Logo({ size = 38, className, showText = true, textClassName }: LogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="CHEF4 logo"
        className="shrink-0"
      >
        {/* Elegant geometric cloche & leaf mark */}
        {/* Base dish line */}
        <path
          d="M6 35H38C38 35 36 37 22 37C8 37 6 35 6 35Z"
          fill="#293D32"
        />
        {/* Dome */}
        <path
          d="M8 32C8 21.5066 14.268 13 22 13C29.732 13 36 21.5066 36 32H8Z"
          fill="#E86F45"
        />
        {/* Steam / Leaf accent */}
        <path
          d="M22 6C23.5 8.5 25 10 22 13C20.5 10 19 8.5 22 6Z"
          fill="#293D32"
        />
        {/* Subtle inner highlight */}
        <path
          d="M13 28C14 20 18 16 22 15C19 18 16 23 15 28H13Z"
          fill="#FFF9F0"
          fillOpacity="0.35"
        />
      </svg>
      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight text-[#292725] flex items-center font-sans",
            textClassName
          )}
          style={{ fontSize: size * 0.62 }}
        >
          CHEF<span className="text-[#E86F45]">4</span>
        </span>
      )}
    </div>
  );
}

export function LogoMark({ size = 38, className }: { size?: number; className?: string }) {
  return <Logo size={size} className={className} showText={false} />;
}

export default Logo;
