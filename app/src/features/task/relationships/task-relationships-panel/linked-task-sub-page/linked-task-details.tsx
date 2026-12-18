import { Link } from "@tanstack/react-router";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { LinkedTaskDescription } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-description";
import { LinkedTaskLocation } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-location";
import { LinkedTaskProperties } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-properties";
import { TaskLinkProgressCards } from "@/features/task/task-page/task-side-panel/task-link-progress-cards";
import { useTaskQuery } from "@/queries/useTaskQuery";
import type { TaskRelationship } from "@/types/types";

/**
 * A linked task at a glance: where it lives, its blockers and subtasks, how
 * it's linked, its status, priority and assignee (editable), and its
 * description (read-only).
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
      {/* As in a task row: the type beside the title, the location under it. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3">
        <TaskTypeIcon type={linked.Type} className="[&_svg]:size-5" />
        <Link
          to="/task/$taskId"
          params={{ taskId: String(linked.ID) }}
          replace
          className="flex min-h-11 items-center rounded-md text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 break-words">
            {linked.Name || "Untitled Task"}
          </span>
        </Link>
        <div className="col-start-2 min-w-0">
          <LinkedTaskLocation task={linked} />
        </div>
      </div>

      <TaskLinkProgressCards taskId={linked.ID} />

      <LinkedTaskProperties
        relationship={relationship}
        assignee={task?.Assignee}
      />

      <LinkedTaskDescription body={task?.Body} />
    </div>
  );
}
