import type { ReactNode } from "react";

/**
 * A rail icon with a small count pill on its top-right corner, like an
 * activity bar badge. The pill is hidden at zero and caps at "99+".
 */
export function RailCountBadge({
  count,
  children,
}: {
  count: number;
  children: ReactNode;
}) {
  return (
    <span className="relative flex">
      {children}
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-border bg-background px-1 text-[0.6rem] font-semibold leading-none text-foreground tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </span>
  );
}
