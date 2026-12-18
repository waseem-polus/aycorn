import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { cn } from "@/lib/utils";
import { RelationshipProgressCard } from "@/features/task/task-page/task-side-panel/relationship-progress-card";

/**
 * Progress of a task's blockers and subtasks. Each card shows only
 * when the task has that kind of link; a lone card spans the full width.
 */
export function TaskLinkProgressCards({
  taskId,
  onOpenLinks,
  className,
}: {
  taskId: number;
  /** Opens the task's links. Omit to only show the progress. */
  onOpenLinks?: () => void;
  className?: string;
}) {
  const blockers = useRelationshipProgress(taskId, "blocking");
  const subtasks = useRelationshipProgress(taskId, "subtask");

  const showBlockers = !!blockers?.type && blockers.total > 0;
  const showSubtasks = !!subtasks?.type && subtasks.total > 0;
  if (!showBlockers && !showSubtasks) return null;

  return (
    <div className={cn("grid grid-flow-col auto-cols-fr gap-3", className)}>
      {showBlockers && (
        <RelationshipProgressCard
          title="Blockers"
          type={blockers.type!}
          progress={blockers}
          doneLabel="Resolved"
          openLabel="Unresolved"
          onOpen={onOpenLinks}
        />
      )}
      {showSubtasks && (
        <RelationshipProgressCard
          title="Subtasks"
          type={subtasks.type!}
          progress={subtasks}
          doneLabel="Done"
          openLabel="Open"
          onOpen={onOpenLinks}
        />
      )}
    </div>
  );
}
