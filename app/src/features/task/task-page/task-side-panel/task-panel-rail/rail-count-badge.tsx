import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A rail icon with a small count pill on its top-right corner, like an
 * activity bar badge. The pill is hidden at zero and caps at "99+".
 * `className` restyles the pill, e.g. to color an alert count.
 */
export function RailCountBadge({
  count,
  className,
  children,
}: {
  count: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className="relative flex">
      {children}
      {count > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-border bg-background px-1 text-[0.6rem] font-semibold leading-none text-foreground tabular-nums",
            className,
          )}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </span>
  );
}
