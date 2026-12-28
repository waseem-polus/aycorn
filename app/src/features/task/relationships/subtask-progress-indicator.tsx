import { ListChecksIcon } from "lucide-react";
import { SegmentedProgress } from "@/components/ui/segmented-progress";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import { ProgressRing } from "@/features/task/relationships/subtask-progress-indicator/progress-ring";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";
import { DONE_FILL, TRACK_FILL } from "@/features/task/relationships/progress-colors";

const isSubtask = (rel: TaskRelationship) =>
  rel.Type.Behavior === "subtask" && rel.Direction === "to";

/**
 * Compact subtask progress for task rows: a short segmented bar (one segment
 * per subtask) and a fraction. The "ring"
 * variant swaps the bar for a circular one where width is tight, and the
 * "card" variant stretches the bar over a written count. Hovering or pressing
 * it lists the subtasks, each a link with the linked-task menu.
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
  variant?: "bar" | "ring" | "card";
  className?: string;
}) {
  const label = `${done} of ${total} subtasks done`;
  const segments = [
    { count: done, className: DONE_FILL },
    { count: total - done, className: TRACK_FILL },
  ];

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
          variant === "card" && "flex w-full flex-col items-start gap-2",
          className,
        )}
      >
        {variant === "card" ? (
          <SegmentedProgress
            aria-hidden
            className="h-1.5 gap-1 pointer-events-none [&>div]:gap-1"
            segments={segments}
          />
        ) : variant === "bar" ? (
          <SegmentedProgress
            aria-hidden
            className="h-1.5 w-14 pointer-events-none"
            segments={segments}
          />
        ) : (
          <ProgressRing done={done} total={total} />
        )}
        {variant === "card" ? (
          <span>
            <span className="font-semibold text-foreground">
              {done} of {total}
            </span>{" "}
            done · {done === total ? "All complete" : `${total - done} left`}
          </span>
        ) : (
          `${done}/${total}`
        )}
      </button>
    </LinkedTasksPeek>
  );
}
