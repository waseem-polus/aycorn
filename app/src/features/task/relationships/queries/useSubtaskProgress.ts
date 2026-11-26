import {
  useRelationshipProgress,
  type RelationshipProgress,
} from "@/features/task/relationships/queries/useRelationshipProgress";

/** Subtask progress, or null when the task has no subtasks. */
export function useSubtaskProgress(
  taskId: number,
): RelationshipProgress | null {
  const progress = useRelationshipProgress(taskId, "subtask");
  if (!progress || progress.total === 0) return null;
  return progress;
}
