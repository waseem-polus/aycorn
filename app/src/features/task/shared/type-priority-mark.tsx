import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { priorityOutlineBadgeClass } from "@/features/task/properties/task-priority-palette";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

// Box, type icon, badge and badge icon per size. The box is a little larger
// than the icon so the badge has a corner to sit on.
const SIZES = {
  sm: { box: "size-5", icon: "[&_svg]:size-4", badge: "size-3.5", glyph: "size-2.5" },
  md: { box: "size-6", icon: "[&_svg]:size-5", badge: "size-4", glyph: "size-2.5" },
  lg: { box: "size-8", icon: "[&_svg]:size-6", badge: "size-4.5", glyph: "size-3" },
} as const;

/**
 * The task's type icon with its priority as a small round badge on the
 * corner, and one hint naming both ("Bug · High priority").
 */
export function TypePriorityMark({
  type,
  priority,
  size = "sm",
  className,
}: {
  type: Task["Type"];
  priority: Task["Priority"];
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const sizes = SIZES[size];
  const hint = [type?.ID ? type.Name : null, `${priority} priority`]
    .filter(Boolean)
    .join(" · ");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* Sized up front so nothing shifts while a new task's type loads. */}
        <span
          aria-label={hint}
          className={cn("relative flex shrink-0", sizes.box, className)}
        >
          <TaskTypeIcon type={type} tooltip={false} className={sizes.icon} />
          {/* The palette's tint is translucent, so an opaque backing keeps
              the type icon from showing through the badge. */}
          <span className="absolute -right-0.5 -bottom-0.5 rounded-full bg-background">
            <span
              className={cn(
                "flex items-center justify-center rounded-full border",
                sizes.badge,
                priorityOutlineBadgeClass(priority),
              )}
            >
              <TaskPriorityIcon variant={priority} className={sizes.glyph} />
            </span>
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
