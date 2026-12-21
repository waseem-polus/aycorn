import { ListChecksIcon } from "lucide-react";
import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";

const isSubtask = (rel: TaskRelationship) =>
  rel.Type.Behavior === "subtask" && rel.Direction === "to";

/**
 * Compact subtask progress for task rows: a short segmented bar (one segment
 * per subtask, same colors as SubtaskProgressBar) and a fraction. The "icon"
 * variant swaps the bar for a list-check icon where width is tight. Hovering
 * or pressing it lists the subtasks, each a link with the linked-task menu.
 */
export function SubtaskProgressIndicator({
  taskId,
  done,
  total,
  variant = "bar",
  className,
}: {
  taskId: number;
  done: number;
  total: number;
  variant?: "bar" | "icon";
  className?: string;
}) {
  const label = `${done} of ${total} subtasks done`;

  return (
    <LinkedTasksPeek
      taskId={taskId}
      title={label}
      icon={<ListChecksIcon className="text-muted-foreground" />}
      filter={isSubtask}
    >
      <button
        type="button"
        aria-label={label}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm text-xs text-muted-foreground tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className,
        )}
      >
        {variant === "bar" ? (
          <SegmentedProgress
            aria-hidden
            className="h-1.5 w-14 pointer-events-none"
            segments={[
              { count: done, className: "bg-primary" },
              {
                count: total - done,
                className: "bg-muted-foreground/25 dark:bg-accent",
              },
            ]}
          />
        ) : (
          <ListChecksIcon aria-hidden className="size-3.5" />
        )}
        {done}/{total}
      </button>
    </LinkedTasksPeek>
  );
}
