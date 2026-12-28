import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";
import { DONE_FILL, TRACK_FILL, UNRESOLVED_FILL } from "@/features/task/relationships/progress-colors";

/**
 * Progress of a section's linked tasks: one block per task, filled when the
 * task's stage is a `done` type. In the section listing this task's blockers,
 * the rest are unresolved.
 */
export function RelationshipDoneProgress({
  relationships,
  className,
}: {
  relationships: TaskRelationship[];
  className?: string;
}) {
  const done = relationships.filter((rel) => rel.Other.Stage.Type === "done").length;

  const isBlockers =
    relationships[0]?.Type.Behavior === "blocking" &&
    relationships[0].Direction === "to";

  return (
    <SegmentedProgress
      aria-hidden
      className={cn("h-1.5", className)}
      segments={[
        { count: done, className: DONE_FILL, label: "Done" },
        {
          count: relationships.length - done,
          className: isBlockers ? UNRESOLVED_FILL : TRACK_FILL,
          label: "Not done",
        },
      ]}
    />
  );
}
