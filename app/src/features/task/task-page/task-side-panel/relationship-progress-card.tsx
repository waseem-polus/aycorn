import type { LucideIcon } from "lucide-react";
import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";

/**
 * A compact status card: title, done/total and a progress bar for one kind
 * of linked task. Clicking it opens the links list.
 */
export function RelationshipProgressCard({
  title,
  icon: Icon,
  progress,
  doneLabel,
  openLabel,
  emptyLabel,
  onOpen,
}: {
  title: string;
  icon: LucideIcon;
  progress: RelationshipProgress | undefined;
  /** Segment tooltip for done tasks, e.g. "Resolved". */
  doneLabel: string;
  /** Segment tooltip for open tasks, e.g. "Unresolved". */
  openLabel: string;
  emptyLabel: string;
  onOpen: () => void;
}) {
  const pct =
    progress && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex flex-col gap-2 rounded-lg border bg-background p-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 cursor-pointer min-w-0"
    >
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5 shrink-0" />
        <span>{title}</span>
        {progress && progress.total > 0 && (
          <span className="ml-auto tabular-nums">{pct}%</span>
        )}
      </span>

      {!progress ? (
        <>
          <Skeleton className="h-5 w-12" />
          <Skeleton className="h-2 w-full" />
        </>
      ) : progress.total === 0 ? (
        <>
          <span className="text-sm text-muted-foreground">{emptyLabel}</span>
          <span className="h-2 w-full rounded-md bg-muted" />
        </>
      ) : (
        <>
          <span className="text-sm font-medium tabular-nums">
            {progress.done}
            <span className="text-muted-foreground font-normal">
              {" "}
              / {progress.total} {doneLabel.toLowerCase()}
            </span>
          </span>
          <SegmentedProgress
            segments={[
              { count: progress.done, className: "bg-primary", label: doneLabel },
              {
                count: progress.total - progress.done,
                className: "bg-primary-foreground dark:bg-accent",
                label: openLabel,
              },
            ]}
          />
        </>
      )}
    </button>
  );
}
