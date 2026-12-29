import { OctagonMinusIcon } from "lucide-react";
import { StageIcon } from "@/features/stage/stage-visual";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import { BlockerToken } from "@/features/task/relationships/link-tokens";
import { blockerWords } from "@/features/task/relationships/link-token-styles";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";
import { UNRESOLVED_ICON, UNRESOLVED_TEXT } from "@/features/task/relationships/progress-colors";

const isUnresolvedBlocker = (rel: TaskRelationship) =>
  rel.Type.Behavior === "blocking" &&
  rel.Direction === "to" &&
  !rel.Other.IsDone;

type Variant = "badge" | "block";

type Props = {
  taskId: number;
  count: number;
  /** "block" is the card's opened form, listing blocker names. */
  variant?: Variant;
  size?: "sm" | "md";
  words?: boolean;
  /** On a clickable task: a click opens the task, not the list. */
  opensTask?: boolean;
};

/**
 * The task's unresolved blockers. Hovering or pressing it lists them, each a
 * link with the linked-task menu. Hidden at zero.
 */
export function UnresolvedBlockersBadge({
  taskId,
  count,
  variant = "badge",
  size,
  words,
  opensTask,
}: Props) {
  if (count === 0) return null;

  const peek = (trigger: React.ReactElement) => (
    <LinkedTasksPeek
      taskId={taskId}
      title={blockerWords(count)}
      icon={<OctagonMinusIcon className={UNRESOLVED_ICON} />}
      filter={isUnresolvedBlocker}
      opensTask={opensTask}
    >
      {trigger}
    </LinkedTasksPeek>
  );

  if (variant === "block")
    return peek(<BlockerBlock taskId={taskId} count={count} />);

  return peek(<BlockerToken count={count} size={size} words={words} />);
}

const useBlockers = (taskId: number) => {
  const { data } = useTaskRelationshipsQuery(taskId);
  return data?.filter(isUnresolvedBlocker) ?? [];
};

function BlockerBlock({
  taskId,
  count,
  className,
  ...props
}: React.ComponentProps<"button"> & { taskId: number; count: number }) {
  const blockers = useBlockers(taskId);
  return (
    <button
      type="button"
      aria-label={blockerWords(count)}
      {...props}
      className={cn(
        "flex w-full min-w-0 cursor-pointer flex-col gap-1 overflow-hidden rounded-md bg-destructive/10 px-2.5 py-2 text-left text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className={cn("flex items-center gap-1.5 font-semibold", UNRESOLVED_TEXT)}>
        <OctagonMinusIcon className="size-3" />
        {blockerWords(count)}
      </span>
      {blockers.slice(0, 2).map((rel, index, shown) => (
        <span key={rel.ID} className="flex w-full min-w-0 items-center gap-1.5 text-foreground">
          <StageIcon stage={rel.Other.Stage} className="size-3 shrink-0" />
          <span className="truncate">{rel.Other.Name}</span>
          {index === shown.length - 1 && blockers.length > shown.length && (
            <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
              +{blockers.length - shown.length}
            </span>
          )}
        </span>
      ))}
    </button>
  );
}
