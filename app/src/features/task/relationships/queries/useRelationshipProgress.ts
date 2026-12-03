import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import type { RelationshipBehavior, TaskRelationshipType } from "@/types/types";

export type RelationshipProgress = {
  done: number;
  total: number;
  /** The type that styles these links (its system type when present). */
  type: TaskRelationshipType | undefined;
};

/**
 * Done/total of the tasks linked *into* this task with the given behavior:
 * its blockers (`blocking`) or its subtasks (`subtask`). Undefined while the
 * links are loading.
 */
export function useRelationshipProgress(
  taskId: number,
  behavior: RelationshipBehavior,
): RelationshipProgress | undefined {
  const { data } = useTaskRelationshipsQuery(taskId);
  if (!data) return undefined;

  const related = data.filter(
    (rel) => rel.Type.Behavior === behavior && rel.Direction === "to",
  );
  const done = related.filter((rel) => rel.Other.IsDone).length;
  const type =
    related.find((rel) => rel.Type.IsSystem)?.Type ?? related[0]?.Type;
  return { done, total: related.length, type };
}
