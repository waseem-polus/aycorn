import { UNRESOLVED_TINT } from "@/features/task/relationships/progress-colors";
import { cn } from "@/lib/utils";

export type TokenSize = "sm" | "md";

export const blockerWords = (count: number) =>
  `${count} blocker${count === 1 ? "" : "s"}`;

const base =
  "relative inline-flex shrink-0 items-center rounded-full tabular-nums whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
/** Looks the same on a phone, but takes a 44px touch. */
export const touch = "cursor-pointer max-md:after:absolute max-md:after:-inset-2.5";
const sizes: Record<TokenSize, string> = {
  sm: "h-5 gap-1 px-1.5 text-[0.6875rem]",
  md: "h-6 gap-1.5 px-2 text-xs",
};

export function blockerTokenClass(size: TokenSize = "md") {
  return cn(base, sizes[size], "border font-semibold [&_svg]:size-3", UNRESOLVED_TINT);
}

export function subtaskTokenClass(done: number, total: number, size: TokenSize = "md") {
  return cn(
    base,
    sizes[size],
    "font-medium",
    done === total
      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
      : "bg-muted text-foreground",
  );
}
