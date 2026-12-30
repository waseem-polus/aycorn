import { useContext, type ReactNode } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { TaskSummary } from "@/features/task/shared/task-summary";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import { cn } from "@/lib/utils";

/**
 * Above the task's title, in the drawer and on the task page: the task at a
 * glance (where it lives, its date and assignee) on the left, the stage on its
 * own on the right. `children` trail the date and assignee.
 */
export function TaskStatusRow({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);

  return (
    <div className={cn("flex items-start gap-3 px-1", className)}>
      {/* Wraps onto two lines where the column is narrow. */}
      <div className="min-w-0 flex-1">
        <TaskSummary fitContainer>{children}</TaskSummary>
      </div>
      {stage && (
        <div className="flex shrink-0 items-center max-md:min-h-11">
          <WorkflowStageChip stage={stage} className="max-w-40" />
        </div>
      )}
    </div>
  );
}
