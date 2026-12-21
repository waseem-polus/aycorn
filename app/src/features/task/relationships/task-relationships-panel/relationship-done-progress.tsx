import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";

/**
 * Progress of a section's linked tasks: one block per task, filled when the
 * task's stage is a `done` type.
 */
export function RelationshipDoneProgress({
  relationships,
  className,
}: {
  relationships: TaskRelationship[];
  className?: string;
}) {
  const done = relationships.filter((rel) => rel.Other.Stage.Type === "done").length;

  return (
    <SegmentedProgress
      aria-hidden
      className={cn("h-1.5", className)}
      segments={[
        { count: done, className: "bg-primary", label: "Done" },
        {
          count: relationships.length - done,
          className: "bg-muted-foreground/25 dark:bg-accent",
          label: "Not done",
        },
      ]}
    />
  );
}
