import * as React from "react";
import { cn } from "@/lib/utils";

export interface StepperProps {
  steps: { label: string; description?: string }[];
  current: number;
  className?: string;
}

export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <div className={cn("flex items-center", className)}>
      {steps.map((step, i) => {
        const isDone = i < current;
        const isCurrent = i === current;
        return (
          <React.Fragment key={step.label}>
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors",
                  isDone || isCurrent
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {isDone ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span className="mt-2 text-xs font-medium text-foreground">{step.label}</span>
              {step.description && (
                <span className="text-xs text-muted-foreground">{step.description}</span>
              )}
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 mt-[-22px] h-0.5 w-12 sm:w-16",
                  isDone ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default Stepper;