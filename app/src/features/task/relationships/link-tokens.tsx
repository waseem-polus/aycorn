import type { ComponentProps } from "react";
import { OctagonMinusIcon } from "lucide-react";
import { DONE_FILL, TRACK_FILL } from "@/features/task/relationships/progress-colors";
import { cn } from "@/lib/utils";
import {
  blockerTokenClass,
  blockerWords,
  subtaskTokenClass,
  touch,
  type TokenSize,
} from "@/features/task/relationships/link-token-styles";

/*
 * Paired tokens: the two shapes every surface uses for blockers and subtasks.
 * Order is always blockers, then subtasks. `sm` is for a calendar day, `md`
 * for rows and headers; `words` spells the noun out where there is room.
 */

/** Past this many subtasks a segment stands for a share, not one task. */
const MAX_SEGMENTS = 8;

/** One bar shape everywhere. Never all filled before all are done. */
export function SegmentMeter({
  done,
  total,
  className,
}: {
  done: number;
  total: number;
  className?: string;
}) {
  const segments = Math.min(total, MAX_SEGMENTS);
  let filled = total <= MAX_SEGMENTS ? done : Math.round((done / total) * segments);
  if (done > 0 && filled === 0) filled = 1;
  if (done < total && filled === segments) filled = segments - 1;

  return (
    <span aria-hidden className={cn("flex h-1.5 w-11 gap-px", className)}>
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-full flex-1 first:rounded-l-full last:rounded-r-full",
            index < filled ? DONE_FILL : TRACK_FILL,
          )}
        />
      ))}
    </span>
  );
}

type TokenProps = ComponentProps<"button"> & {
  size?: TokenSize;
  words?: boolean;
};

export function BlockerToken({
  count,
  size = "md",
  words,
  className,
  ...props
}: TokenProps & { count: number }) {
  return (
    <button
      type="button"
      aria-label={`${count} unresolved blockers`}
      {...props}
      className={cn(blockerTokenClass(size), touch, className)}
    >
      <OctagonMinusIcon />
      {words ? blockerWords(count) : count}
    </button>
  );
}

export function SubtaskToken({
  done,
  total,
  size = "md",
  words,
  className,
  ...props
}: TokenProps & { done: number; total: number }) {
  return (
    <button
      type="button"
      aria-label={`${done} of ${total} subtasks done`}
      {...props}
      className={cn(subtaskTokenClass(done, total, size), touch, className)}
    >
      <SegmentMeter done={done} total={total} className={size === "sm" ? "w-6" : words ? undefined : "max-md:w-6"} />
      {done}/{total}
      {words && " subtasks"}
    </button>
  );
}
