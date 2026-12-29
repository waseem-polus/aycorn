import { Skeleton } from "@/components/ui/skeleton";
import { LinkedTaskItem } from "@/features/task/relationships/linked-tasks-peek/linked-task-item";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import type { TaskRelationship } from "@/types/types";

/** The links of `taskId` that pass `filter`, fetched when this mounts. */
export function LinkedTasksList({
  taskId,
  filter,
  onLeave,
  onMenuOpen,
  itemClassName,
}: {
  taskId: number;
  filter: (relationship: TaskRelationship) => boolean;
  /** A task is being opened: close whatever holds the list. */
  onLeave: () => void;
  onMenuOpen?: () => void;
  itemClassName?: string;
}) {
  const { data, isPending, isError } = useTaskRelationshipsQuery(taskId);

  if (isPending)
    return (
      <div className="flex flex-col gap-2 px-3 py-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  if (isError)
    return (
      <p className="px-3 py-1 text-sm text-muted-foreground">
        Couldn't load tasks.
      </p>
    );

  const relationships = data.filter(filter);
  if (relationships.length === 0)
    return (
      <p className="px-3 py-1 text-sm text-muted-foreground">No tasks left.</p>
    );

  return (
    <ul className="flex flex-col">
      {relationships.map((rel) => (
        <li key={rel.ID}>
          <LinkedTaskItem
            taskId={taskId}
            relationship={rel}
            onLeave={onLeave}
            onMenuOpen={onMenuOpen}
            className={itemClassName}
          />
        </li>
      ))}
    </ul>
  );
}
