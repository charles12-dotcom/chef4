"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const uid = id ?? React.useId();
    return (
      <div className={cn("flex items-start gap-3", className)}>
        <input
          id={uid}
          type="checkbox"
          ref={ref}
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0 rounded-md border border-border bg-white text-primary accent-primary focus:ring-2 focus:ring-ring",
          )}
          {...props}
        />
        {label && (
          <label htmlFor={uid} className="text-sm text-muted-foreground leading-5 cursor-pointer">
            {label}
          </label>
        )}
      </div>
    );
  },
);
Checkbox.displayName = "Checkbox";
