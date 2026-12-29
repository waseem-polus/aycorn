import { useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useIsMobile } from "@/hooks/useMobile";
import { TaskHealthSignals } from "@/features/task/header/task-health-signals";
import { TaskSummary } from "@/features/task/shared/task-summary";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";

/**
 * Above the task page's title: the task at a glance (where it lives, its date
 * and assignee) on the left, the stage on its own on the right. On desktop
 * the side rail carries subtask progress, unresolved blockers and the
 * modified time; a phone has no rail, so its progress and blockers trail
 * the date and assignee, leaving the stage alone.
 */
export function TaskPageStatusRow() {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);
  const isMobile = useIsMobile();

  return (
    <div className="flex items-start gap-3 px-1">
      {/* Wraps onto two lines where the column is narrow. */}
      <div className="min-w-0 flex-1">
        <TaskSummary fitContainer>
          {isMobile && <TaskHealthSignals words />}
        </TaskSummary>
      </div>
      {stage && (
        <div className="flex shrink-0 items-center max-md:min-h-11">
          <WorkflowStageChip stage={stage} className="max-w-40" />
        </div>
      )}
    </div>
  );
}
