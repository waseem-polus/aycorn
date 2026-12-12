import type { Stage } from "@/types/types";
import { StageIcon } from "@/features/stage/stage-visual";
import { stageBadgeClass } from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";

/**
 * A task's stage (its status): the stage's icon and name, tinted in its color.
 * Given a bounded width (`max-w-full` inside a sized parent), a long name
 * ellipsizes.
 */
export function WorkflowStageChip({
  stage,
  className = "",
}: {
  stage: Stage;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
        stageBadgeClass(stage.Color),
        className,
      )}
    >
      <StageIcon stage={stage} className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">{stage.Name}</span>
    </span>
  );
}
