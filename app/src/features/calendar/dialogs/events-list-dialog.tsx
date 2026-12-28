import { format } from "date-fns";
import { useContext, type ReactNode } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/responsive-modal";
import { cn } from "@/lib/utils";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { formatTime } from "@/features/calendar/helpers";
import type { ChecklistTask } from "@/types/types";
import { getTaskColor, getTaskTime } from "@/features/calendar/interfaces";
import { stageCalendarCellClass } from "@/features/stage/stage-palette";
import { EventBullet } from "@/features/calendar/views/monthView";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { ProjectContext } from "@/contexts/project/ProjectContext";

interface EventListDialogProps {
  date: Date;
  tasks: ChecklistTask[];
  /** The trigger. */
  children: ReactNode;
}

/**
 * A day's tasks, for phones, where month cells are too narrow to show them.
 *
 * @deprecated
 */
export function EventListDialog({
  date,
  tasks,
  children,
}: EventListDialogProps) {
  const cellEvents = tasks;
  const { badgeVariant, use24HourFormat } = useCalendar();
  const { dateField, projectIdOf } = useCalendarHost();
  const { openTask } = useTaskDrawer();
  const { Project } = useContext(ProjectContext);

  const handleOpenTask = (task: ChecklistTask) => {
    const projectId = projectIdOf?.(task) ?? Project.ID;
    openTask(task.ID, { ...task, ProjectID: projectId });
  };

  return (
    <Modal>
      <ModalTrigger asChild>{children}</ModalTrigger>
      <ModalContent className="sm:max-w-[425px]">
        <ModalHeader>
          <ModalTitle className="my-2">
            <div className="flex items-center gap-2">
              <EventBullet
                color={cellEvents[0] ? getTaskColor(cellEvents[0]) : "blue"}
                className=""
              />
              <p className="text-sm font-medium">
                Events on {format(date, "EEEE, MMMM d, yyyy")}
              </p>
            </div>
          </ModalTitle>
        </ModalHeader>
        <div className="max-h-[60vh] overflow-y-auto space-y-2">
          {cellEvents.length > 0 ? (
            cellEvents.map((task) => (
              <div
                key={task.ID}
                onClick={() => handleOpenTask(task)}
                className={cn(
                  "flex items-center gap-2 p-2 border rounded-md hover:bg-muted cursor-pointer",
                  badgeVariant === "colored" &&
                    cn(
                      "text-white",
                      stageCalendarCellClass(getTaskColor(task)),
                    ),
                )}
              >
                <EventBullet color={getTaskColor(task)} />
                <div className="flex justify-between items-center w-full">
                  <p className="text-sm font-medium">
                    {task.Name || "Untitled Task"}
                  </p>
                  <p className="text-xs">
                    {formatTime(
                      getTaskTime(task, dateField, "start") ?? "",
                      use24HourFormat,
                    )}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No events for this date.
            </p>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
