import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { cn } from "@/lib/utils";
import { stageProgressClass } from "@/features/stage/stage-palette";
import { capitalize } from "@/features/task/relationships/relationships-grouping";
import { STAGE_TYPE_COLORS } from "@/features/workflows/shared/stage-type-rules";
import type { StageType, TaskRelationship } from "@/types/types";

// Most finished first, so the bar fills from the left.
const PROGRESS_ORDER: StageType[] = ["done", "doing", "todo", "open"];

/**
 * Progress of a section's linked tasks, split by stage *type* rather than by
 * stage: links cross projects and workflows, so only the type is comparable.
 */
export function RelationshipStageTypeProgress({
  relationships,
  className,
}: {
  relationships: TaskRelationship[];
  className?: string;
}) {
  const counts: Record<StageType, number> = { open: 0, todo: 0, doing: 0, done: 0 };
  for (const rel of relationships) counts[rel.Other.Stage.Type]++;

  return (
    <SegmentedProgress
      variant="blocks"
      className={cn("h-1.5", className)}
      segments={PROGRESS_ORDER.map((type) => ({
        count: counts[type],
        className: stageProgressClass(STAGE_TYPE_COLORS[type]),
        label: capitalize(type),
      }))}
    />
  );
}
