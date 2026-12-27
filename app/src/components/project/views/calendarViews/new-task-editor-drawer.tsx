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
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCallback, useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import type { ChecklistTask } from "@/types/types";

export function NewTaskEditorDrawer({
  date,
  setTaskDrawerOpen,
}: {
  date: Date;
  setTaskDrawerOpen: (open: boolean) => void;
}) {
  const { setState: setTask } = useContext(TaskContext);
  const { Project, Checklists, Stages } = useContext(ProjectContext);
  const { create } = useTaskMutation(Project.ID);
  const { isMobile, openTaskPage, claimCreate, releaseCreate } =
    useTaskPageOnMobile();

  // Always build from the defaults, never from whatever the (long-lived)
  // context happens to hold — a leftover value would be baked into the new task.
  const handleAddTask = useCallback(() => {
    if (!claimCreate()) return;
    create.mutate(
      {
        ...defaultTaskContextValue.state,
        Checklist: getDefaultChecklistId(Checklists),
        Stage: getDefaultStageId(Stages),
        TimePlannedStart: toApiDate(date),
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
    isMobile,
    openTaskPage,
    claimCreate,
    releaseCreate,
  ]);

  const trigger = (
    <Button
      variant="ghost"
      className="border h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"
      size="icon-sm"
      onClick={handleAddTask}
    >
      <Plus className="size-4" />
    </Button>
  );

  // A phone goes to the new task's page once it exists.
  if (isMobile) return trigger;

  return (
    <TaskEditorDrawer
      onOpenChange={(open) => {
        setTaskDrawerOpen(open);
        if (!open) {
          setTask(defaultTaskContextValue.state);
        }
      }}
    >
      {trigger}
    </TaskEditorDrawer>
  );
}
