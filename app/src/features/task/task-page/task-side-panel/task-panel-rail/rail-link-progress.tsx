import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import type { TaskRelationshipType } from "@/types/types";

/**
 * A compact, display-only progress readout inside the rail's Links tab: the
 * relationship type's icon (in the type's color) over done/total. The tab
 * itself is the click target and its hover card has the full details.
 */
export function RailLinkProgress({
  type,
  progress,
}: {
  type: TaskRelationshipType;
  progress: Pick<RelationshipProgress, "done" | "total">;
}) {
  return (
    <span className="flex flex-col items-center gap-0.5">
      <DynamicIcon
        name={type.Icon as IconName}
        className={cn("size-3.5", stageStrokeClass(type.Color))}
        fallback={() => <LinkIcon className="size-3.5" />}
      />
      <span className="text-[0.65rem] tabular-nums">
        {progress.done}/{progress.total}
      </span>
    </span>
  );
}
