import type { ChecklistTask } from "@/types/types";

export type SubtaskProgress = { done: number; total: number };

/** A listed task's subtask progress, or null when it has no subtasks. */
export const subtaskProgress = (
  task: Pick<ChecklistTask, "SubtasksDone" | "SubtasksTotal">,
): SubtaskProgress | null =>
  task.SubtasksTotal > 0
    ? { done: task.SubtasksDone, total: task.SubtasksTotal }
    : null;
