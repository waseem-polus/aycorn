import type { ReactNode } from "react";
import { revealOnRowHover } from "@/features/task/task-row/row-hover-label";
import { cn } from "@/lib/utils";

/**
 * One fact in a task row with its progressive label: the label floats above
 * the value while the row is hovered or focused, without shifting the row.
 */
export function RowFact({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    // A fixed height keeps every label on one baseline, whatever the value.
    <span className={cn("relative flex h-6 min-w-0 items-center", className)}>
      <span
        aria-hidden
        className={cn(
          revealOnRowHover,
          "absolute bottom-full left-0 mb-0.5 text-[0.625rem] leading-none whitespace-nowrap text-muted-foreground",
        )}
      >
        {label}
      </span>
      {children}
    </span>
  );
}
