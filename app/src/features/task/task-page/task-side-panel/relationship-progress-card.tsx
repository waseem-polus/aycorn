import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { SegmentedProgress } from "@/components/ui/segmented-progress";
import {
  stageProgressClass,
  stageStrokeClass,
} from "@/features/stage/stage-palette";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import type { TaskRelationshipType } from "@/types/types";
import { cn } from "@/lib/utils";

/**
 * A compact status card: title, done/total and a progress bar for one kind
 * of linked task, accented with its relationship type's color and icon.
 * Clicking it opens the links list; without `onOpen` it's plain text.
 */
export function RelationshipProgressCard({
  title,
  type,
  progress,
  doneLabel,
  openLabel,
  onOpen,
}: {
  title: string;
  type: TaskRelationshipType;
  progress: Pick<RelationshipProgress, "done" | "total">;
  /** Segment tooltip for done tasks, e.g. "Resolved". */
  doneLabel: string;
  /** Segment tooltip for open tasks, e.g. "Unresolved". */
  openLabel: string;
  onOpen?: () => void;
}) {
  const pct = Math.round((progress.done / progress.total) * 100);

  const Card = onOpen ? "button" : "div";

  return (
    <Card
      type={onOpen && "button"}
      onClick={onOpen}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-lg border bg-background p-3 text-left",
        onOpen &&
          "cursor-pointer transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
      )}
    >
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <DynamicIcon
          name={type.Icon as IconName}
          className={cn("size-4", stageStrokeClass(type.Color))}
          fallback={() => <LinkIcon className="size-4" />}
        />
        <span>{title}</span>
        <span className="ml-auto tabular-nums">{pct}%</span>
      </span>

      <span className="text-sm font-medium tabular-nums">
        {progress.done}
        <span className="text-muted-foreground font-normal">
          {" "}
          / {progress.total} {doneLabel.toLowerCase()}
        </span>
      </span>
      <SegmentedProgress
        segments={[
          {
            count: progress.done,
            className: stageProgressClass(type.Color),
            label: doneLabel,
          },
          {
            count: progress.total - progress.done,
            className: "bg-muted",
            label: openLabel,
          },
        ]}
      />
    </Card>
  );
}
