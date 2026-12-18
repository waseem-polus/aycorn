import { useContext } from "react";
import { LandPlotIcon, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import RelativePlannedDateBadge from "@/features/task/properties/relative-planned-date-badge";
import TaskTypeBadge from "@/features/task/properties/task-type-badge";
import { TaskRelationshipBadges } from "@/features/task/relationships/task-relationship-badges";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";

/**
 * The task's properties at a glance, shown under its name on the task page.
 * With `onOpenDetails` (a phone) the row is one button that opens the details
 * sheet, where the properties are edited.
 */
export function TaskPropertyChips({
  onOpenDetails,
}: {
  onOpenDetails?: () => void;
}) {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);

  const chips = (
    <>
      <TaskTypeBadge type={task.Type} />
      {stage && <WorkflowStageChip stage={stage} />}
      <Badge variant="secondary">
        <LandPlotIcon className="size-2" />
        {task.ChecklistName}
      </Badge>
      <Badge
        variant={task.Assignee !== "" ? "secondary" : "outline"}
        className={task.Assignee !== "" ? "" : "text-muted-foreground"}
      >
        <User className="size-2" />
        {task.Assignee !== "" ? task.Assignee : "—"}
      </Badge>
      <RelativePlannedDateBadge
        start={task.TimePlannedStart}
        end={task.TimePlannedEnd}
        overdue={
          task.TimePlannedStart !== null &&
          new Date(task.TimePlannedEnd ?? task.TimePlannedStart) < new Date() &&
          stage?.Type !== "done"
        }
      />
      <TaskRelationshipBadges taskId={task.ID} withSeparator />
    </>
  );

  if (onOpenDetails) {
    return (
      <button
        type="button"
        aria-label="Edit task details"
        onClick={onOpenDetails}
        className="-mx-1 mb-2 flex min-h-11 flex-wrap items-center gap-1.5 rounded-md px-1 py-1 text-left outline-none active:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        {chips}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 pb-2">{chips}</div>
  );
}
