import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";
import { RailCountBadge } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-count-badge";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import type { TaskRelationshipType } from "@/types/types";

/**
 * The rail's blocker readout inside the Links tab: the blocking type's icon
 * with a red badge counting only the unresolved blockers. The rail renders it
 * only while one is unresolved; the hover card still has resolved progress.
 * Display-only: the tab is the click target.
 */
export function RailBlockerCount({
  type,
  progress,
}: {
  type: TaskRelationshipType;
  progress: Pick<RelationshipProgress, "done" | "total">;
}) {
  const unresolved = progress.total - progress.done;

  return (
    <span className="flex py-1">
      <RailCountBadge
        count={unresolved}
        className="border-transparent bg-destructive text-white dark:bg-destructive/60"
      >
        <DynamicIcon
          name={type.Icon as IconName}
          className={cn("size-4", stageStrokeClass(type.Color))}
          fallback={() => <LinkIcon className="size-4" />}
        />
      </RailCountBadge>
    </span>
  );
}
