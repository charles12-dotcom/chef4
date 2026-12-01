import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "coral" | "forest" | "secondary" | "outline" | "ghost" | "danger" | "link";
export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  coral:
    "bg-[#E86F45] text-white hover:bg-[#D75F36] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#E86F45]/40 shadow-sm font-semibold",
  forest:
    "bg-[#293D32] text-white hover:bg-[#1E2E25] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#293D32]/40 shadow-sm font-semibold",
  secondary:
    "bg-[#F1E9DF] text-[#292725] hover:bg-[#E7DDCE] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#E86F45]/30 font-medium",
  outline:
    "border-2 border-[#E8E0D5] bg-white text-[#292725] hover:bg-[#FFF9F0] hover:border-[#E86F45] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#E86F45]/30 font-medium shadow-xs",
  ghost:
    "text-[#292725] hover:bg-[#F1E9DF]/70 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#E86F45]/30 font-medium",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-rose-500/40 shadow-sm font-semibold",
  link:
    "text-[#E86F45] underline-offset-4 hover:underline p-0 h-auto font-medium",
};

const sizeStyles: Record<ButtonSize, string> = {
  default: "h-11 px-5 py-2 text-sm rounded-xl",
  sm: "h-9 rounded-lg px-3.5 text-xs font-medium",
  lg: "h-12 px-6 rounded-xl text-base font-semibold",
  icon: "h-10 w-10 rounded-xl",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "coral", size = "default", asChild = false, children, ...props },
    ref,
  ) => {
    const base =
      "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-150 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer";

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(base, variantStyles[variant], sizeStyles[size], className),
        ref,
        ...props,
      } as React.HTMLAttributes<HTMLElement>);
    }

    return (
      <button
        className={cn(base, variantStyles[variant], sizeStyles[size], className)}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button };
