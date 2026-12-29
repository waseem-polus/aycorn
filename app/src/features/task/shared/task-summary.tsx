import { useContext, type ReactNode } from "react";
import { startOfDay } from "date-fns";
import { Separator } from "@/components/ui/separator";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { TaskLocation } from "@/features/task/task-drawer/task-location";
import { AssigneeFact } from "@/features/task/task-row/assignee-fact";
import { ScheduledFact } from "@/features/task/task-row/scheduled-fact";
import { cn } from "@/lib/utils";

/**
 * The open task at a glance, above its name in the drawer and on the task
 * page: where it lives, then its date and assignee. `fitContainer` puts those
 * on two lines where the column is narrow (the task page on a phone or beside
 * its open side panel) and makes the location link touch-sized on a phone.
 * `children` trail the date and assignee.
 */
export function TaskSummary({
  fitContainer = false,
  className,
  children,
}: {
  fitContainer?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const { state: task } = useContext(TaskContext);
  const { Stages } = useContext(ProjectContext);
  const stage = Stages.find((s) => s.ID === task.Stage);

  // As the task row has it: overdue once the planned span has fully passed.
  const plannedUntil = task.TimePlannedEnd ?? task.TimePlannedStart;
  const overdue =
    plannedUntil !== null &&
    new Date(plannedUntil) < startOfDay(new Date()) &&
    stage?.Type !== "done";

  const summary = (
    <div
      className={cn(
        "flex gap-x-3 gap-y-1.5",
        fitContainer
          ? "flex-col items-start @md:flex-row @md:flex-wrap @md:items-center max-md:[&_a]:min-h-11 max-md:[&_a]:items-center"
          : "flex-wrap items-center",
        className,
      )}
    >
      <TaskLocation />

      {/* Date and assignee read as the task row shows them. A divider keeps
          them from running into the location, which is the same muted text. */}
      <Separator
        orientation="vertical"
        className={cn("h-4!", fitContainer && "hidden @md:block")}
      />

      <span className="flex items-center gap-3">
        <ScheduledFact
          start={task.TimePlannedStart}
          end={task.TimePlannedEnd}
          hasStartTime={task.HasTimePlannedStart}
          hasEndTime={task.HasTimePlannedEnd}
          overdue={overdue}
          completed={task.TimeCompleted}
        />
        <AssigneeFact assignee={task.Assignee} />
        {children}
      </span>
    </div>
  );

  return fitContainer ? <div className="@container">{summary}</div> : summary;
}
