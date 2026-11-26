import { useContext } from "react";
import { LandPlotIcon, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import RelativePlannedDateBadge from "@/features/task/properties/relative-planned-date-badge";
import TaskTypeBadge from "@/features/task/properties/task-type-badge";
import { TaskRelationshipBadges } from "@/features/task/relationships/task-relationship-badges";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";

/** The task's properties at a glance, shown under its name on the task page. */
export function TaskPropertyChips() {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);

  return (
    <div className="flex flex-wrap items-center gap-1.5 pb-2">
      <TaskTypeBadge type={task.Type} />
      {stage && <WorkflowStageChip className="rounded-full" stage={stage} />}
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
    </div>
  );
}
