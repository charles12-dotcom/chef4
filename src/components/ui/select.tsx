import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, icon, error, id, children, ...props }, ref) => {
    const uid = id ?? React.useId();
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={uid}
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground z-10">
              {icon}
            </span>
          )}
          <select
            id={uid}
            ref={ref}
            className={cn(
              "w-full appearance-none rounded-xl border border-border bg-white py-3.5 text-[15px] text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-ring/20",
              icon ? "pl-12" : "pl-4",
              "pr-10",
              error ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "",
              className,
            )}
            {...props}
          >
            {children}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);
Select.displayName = "Select";

export default Select;