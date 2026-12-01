import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ChipProps {
  children: React.ReactNode;
  selected?: boolean;
  onRemove?: () => void;
  className?: string;
}

export function Chip({ children, selected = false, onRemove, className }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
        selected
          ? "bg-primary text-primary-foreground"
          : "bg-white border border-border text-foreground hover:border-primary/50",
        className,
      )}
    >
      {children}
      {selected && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

export default Chip;