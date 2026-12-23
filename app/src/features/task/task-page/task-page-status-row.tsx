import { useContext } from "react";
import { RelativeTimeWithTooltip } from "@/components/relative-time-with-tooltip";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useIsMobile } from "@/hooks/useMobile";
import { TaskHealthSignals } from "@/features/task/header/task-health-signals";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";

/**
 * Above the task page's title: when the task was last modified, then the
 * stage. On desktop the side rail's Links tab carries subtask progress and
 * unresolved blockers; a phone has no rail (its bottom nav leaves progress
 * out), so they stay here.
 */
export function TaskPageStatusRow() {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);
  const isMobile = useIsMobile();

  return (
    <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
      <RelativeTimeWithTooltip
        date={task.TimeModified}
        label="Modified"
        // "9h ago" keeps a phone's row on one line.
        compact={isMobile}
        className="text-xs"
      />
      <div className="ml-auto flex items-center gap-2">
        {isMobile && <TaskHealthSignals />}
        {stage && <WorkflowStageChip stage={stage} className="max-w-40" />}
      </div>
    </div>
  );
}
