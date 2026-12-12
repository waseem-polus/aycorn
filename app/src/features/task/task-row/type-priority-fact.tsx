import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

/**
 * A task's type glyph stacked over its priority, with one hint naming both
 * ("Bug · High priority"). It lays the two on the parent grid's first two
 * rows (subgrid), level with the row's title and checklist lines.
 */
export function TypePriorityFact({
  type,
  priority,
  className,
}: {
  type: Task["Type"];
  priority: Task["Priority"];
  className?: string;
}) {
  const hint = [type?.ID ? type.Name : null, `${priority} priority`]
    .filter(Boolean)
    .join(" · ");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          aria-label={hint}
          className={cn(
            "grid grid-rows-subgrid items-center justify-items-center self-stretch",
            className,
          )}
        >
          <TaskTypeIcon type={type} tooltip={false} className="row-start-1" />
          <TaskPriorityIcon variant={priority} className="row-start-2 shrink-0" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
