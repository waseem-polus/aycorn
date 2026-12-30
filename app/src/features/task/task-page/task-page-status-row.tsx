import { useIsMobile } from "@/hooks/useMobile";
import { TaskHealthSignals } from "@/features/task/header/task-health-signals";
import { TaskStatusRow } from "@/features/task/shared/task-status-row";

/**
 * The task page's status row. On desktop the side rail carries subtask
 * progress, unresolved blockers and the modified time; a phone has no rail, so
 * its progress and blockers trail the date and assignee, leaving the stage
 * alone.
 */
export function TaskPageStatusRow() {
  const isMobile = useIsMobile();

  return (
    <TaskStatusRow>
      {isMobile && <TaskHealthSignals words />}
    </TaskStatusRow>
  );
}
