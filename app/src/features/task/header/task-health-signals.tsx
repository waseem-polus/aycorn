import { useContext } from "react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { subtaskProgress } from "@/features/task/relationships/subtask-progress";
import { SubtaskProgressIndicator } from "@/features/task/relationships/subtask-progress-indicator";
import { UnresolvedBlockersBadge } from "@/features/task/relationships/unresolved-blockers-badge";

/**
 * The open task's subtask progress and unresolved blockers, as the task rows
 * show them. Counted from the task's links, which stay current while they are
 * edited in the drawer; the counts the task was opened with fill in until the
 * links load.
 */
export function TaskHealthSignals({ words }: { words?: boolean }) {
  const { state: task } = useContext(TaskContext);
  const blockers = useRelationshipProgress(task.ID, "blocking");
  const subtasks =
    useRelationshipProgress(task.ID, "subtask") ?? subtaskProgress(task);

  return (
    <>
      <UnresolvedBlockersBadge
        taskId={task.ID}
        count={
          blockers ? blockers.total - blockers.done : task.UnresolvedBlockers
        }
        words={words}
      />
      {subtasks && subtasks.total > 0 && (
        <SubtaskProgressIndicator
          taskId={task.ID}
          done={subtasks.done}
          total={subtasks.total}
          words={words}
        />
      )}
    </>
  );
}
