import { getDefaultChecklistId } from "@/features/checklists/default-checklist";
import { getDefaultStageId } from "@/features/stage/default-stage";
import {
  defaultTaskContextValue,
  TaskContext,
} from "@/contexts/task/TaskContext";
import { toApiDate } from "@/utils/date";
import { useTaskPageOnMobile } from "@/features/task/hooks/useTaskPageOnMobile";
import { useTaskMutation } from "@/queries/useTaskMutation";
import TaskEditorDrawer from "@/features/task/task-editor-drawer";
import { useCallback, useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import type { ChecklistTask } from "@/types/types";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";

export function NewTaskEditorDrawer({
  date,
  startTime,
}: {
  date: Date;
  startTime: { hour: number; minute: number };
}) {
  const { setState: setTask } = useContext(TaskContext);
  const { Project, Checklists, Stages } = useContext(ProjectContext);
  const { create } = useTaskMutation(Project.ID);
  const { isMobile, openTaskPage, claimCreate, releaseCreate } =
    useTaskPageOnMobile();
  const { onCreateDrawerOpenChange } = useCalendarHost();

  // Always build from the defaults, never from whatever the (long-lived)
  // context happens to hold — a leftover value would be baked into the new task.
  const handleAddTask = useCallback(() => {
    if (!claimCreate()) return;

    const startDateTime = new Date(date);
    startDateTime.setHours(startTime.hour, startTime.minute);

    const endDateTime = new Date(date);
    endDateTime.setHours(startTime.hour, startTime.minute + 30);

    create.mutate(
      {
        ...defaultTaskContextValue.state,
        Checklist: getDefaultChecklistId(Checklists),
        Stage: getDefaultStageId(Stages),
        TimePlannedStart: toApiDate(startDateTime),
        TimePlannedEnd: toApiDate(endDateTime),
        HasTimePlannedStart: true,
        HasTimePlannedEnd: true,
      },
      {
        onSuccess: (newTask: ChecklistTask) => {
          if (isMobile) openTaskPage(newTask.ID);
          else setTask(newTask);
        },
        onError: releaseCreate,
      },
    );
  }, [
    create,
    Checklists,
    Stages,
    setTask,
    date,
    startTime,
    isMobile,
    openTaskPage,
    claimCreate,
    releaseCreate,
  ]);

  const trigger = (
    <div
      onClick={handleAddTask}
      className="absolute inset-0 cursor-pointer transition-colors hover:bg-secondary"
    />
  );

  // A phone goes to the new task's page once it exists.
  if (isMobile) return trigger;

  return (
    <TaskEditorDrawer
      onOpenChange={(open) => {
        onCreateDrawerOpenChange?.(open);
        if (!open) {
          setTask(defaultTaskContextValue.state);
        }
      }}
    >
      {trigger}
    </TaskEditorDrawer>
  );
}
