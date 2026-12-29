import { ListChecksIcon } from "lucide-react";
import { StageIcon } from "@/features/stage/stage-visual";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import { SegmentMeter, SubtaskToken } from "@/features/task/relationships/link-tokens";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";

const isSubtask = (rel: TaskRelationship) =>
  rel.Type.Behavior === "subtask" && rel.Direction === "to";

/**
 * Subtask progress: the token on rows, headers and the calendar, and an opened
 * block with the next tasks on a card. Hovering or pressing it lists the
 * subtasks, each a link with the linked-task menu.
 */
export function SubtaskProgressIndicator({
  taskId,
  done,
  total,
  variant = "badge",
  size,
  words,
  compact,
  opensTask,
}: {
  taskId: number;
  done: number;
  total: number;
  variant?: "badge" | "card";
  size?: "sm" | "md";
  words?: boolean;
  /** A card that already lists blockers keeps only the count and bar. */
  compact?: boolean;
  /** On a clickable task: a click opens the task, not the list. */
  opensTask?: boolean;
}) {
  return (
    <LinkedTasksPeek
      taskId={taskId}
      title={`${done} of ${total} subtasks done`}
      icon={<ListChecksIcon className="text-muted-foreground" />}
      filter={isSubtask}
      opensTask={opensTask}
    >
      {variant === "card" ? (
        <SubtaskBlock taskId={taskId} done={done} total={total} compact={compact} />
      ) : (
        <SubtaskToken done={done} total={total} size={size} words={words} />
      )}
    </LinkedTasksPeek>
  );
}

function SubtaskBlock({
  taskId,
  done,
  total,
  compact,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  taskId: number;
  done: number;
  total: number;
  compact?: boolean;
}) {
  const { data } = useTaskRelationshipsQuery(taskId);
  const open = data?.filter((rel) => isSubtask(rel) && !rel.Other.IsDone) ?? [];
  const next = compact ? [] : open.slice(0, 2);

  return (
    <button
      type="button"
      aria-label={`${done} of ${total} subtasks done`}
      {...props}
      className={cn(
        "flex w-full cursor-pointer flex-col gap-2 rounded-sm text-left text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="flex w-full justify-between tabular-nums">
        <span className="font-semibold text-foreground">Subtasks {done}/{total}</span>
        <span className="text-muted-foreground">
          {done === total ? "All done" : `${total - done} left`}
        </span>
      </span>
      <SegmentMeter done={done} total={total} className="w-full gap-0.5" />
      {next.map((rel, index) => (
        <span key={rel.ID} className="flex w-full min-w-0 items-center gap-2 text-foreground">
          <StageIcon stage={rel.Other.Stage} className="size-3 shrink-0" />
          <span className="truncate">{rel.Other.Name}</span>
          {index === next.length - 1 && open.length > next.length && (
            <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
              +{open.length - next.length}
            </span>
          )}
        </span>
      ))}
    </button>
  );
}
