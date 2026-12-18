import { Link } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { LinkedTaskDescription } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-description";
import { LinkedTaskLink } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-link";
import { LinkedTaskProperties } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-properties";
import { TaskLinkProgressCards } from "@/features/task/task-page/task-side-panel/task-link-progress-cards";
import { useTaskQuery } from "@/queries/useTaskQuery";
import type { TaskRelationship } from "@/types/types";

/**
 * A linked task at a glance: the link to it, then the task itself: what it
 * is, its priority, stage and assignee (editable), and its blockers, subtasks
 * and description (read-only).
 */
export function LinkedTaskDetails({
  relationship,
}: {
  relationship: TaskRelationship;
}) {
  const linked = relationship.Other;
  // Never a cached copy: the description is drawn once and may have changed.
  const { data, isFetchedAfterMount } = useTaskQuery(linked.ID);
  const task = isFetchedAfterMount ? data : undefined;

  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-3 pb-6"
      data-vaul-no-drag
    >
      <LinkedTaskLink relationship={relationship} />

      <Separator />

      {/* Laid out like its row in the links list. */}
      <Link
        to="/task/$taskId"
        params={{ taskId: String(linked.ID) }}
        replace
        className="flex min-h-11 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <TaskTypeIcon type={linked.Type} className="[&_svg]:size-5" />
        <span className="flex min-w-0 flex-1 flex-col break-words">
          <span className="text-lg font-semibold">
            {linked.Name || "Untitled Task"}
          </span>
          <span className="text-sm text-muted-foreground">
            {linked.ProjectName} · {linked.ChecklistName}
          </span>
        </span>
      </Link>

      <LinkedTaskProperties task={linked} assignee={task?.Assignee} />

      <TaskLinkProgressCards taskId={linked.ID} />

      <LinkedTaskDescription body={task?.Body} />
    </div>
  );
}
