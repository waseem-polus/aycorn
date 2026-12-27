import {
  defaultTaskContextValue,
  TaskContext,
} from "@/contexts/task/TaskContext";
import { useTaskPageOnMobile } from "@/features/task/hooks/useTaskPageOnMobile";
import { useTaskMutation } from "@/queries/useTaskMutation";
import TaskEditorDrawer from "./task-editor-drawer";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCallback, useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import type { ChecklistTask, Task } from "@/types/types";
import { Slot } from "@radix-ui/react-slot";
import { getDefaultChecklistId } from "@/features/checklists/default-checklist";
import { getDefaultStageId } from "@/features/stage/default-stage";

export function NewTaskEditorDrawer({
  setTaskDrawerOpen,
  defaults,
  children,
  triggerRef,
}: {
  setTaskDrawerOpen: (open: boolean) => void;
  // Fields the new task starts with, e.g. a board column's stage or priority.
  // Without a Stage it lands in the workflow's open stage.
  defaults?: Partial<Task>;
  // Custom trigger; defaults to a "New Task" button.
  children?: React.ReactNode;
  // Lets a keyboard command press the trigger, running the same create-and-open flow.
  triggerRef?: React.Ref<HTMLElement>;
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
        ...defaults,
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
    defaults,
    isMobile,
    openTaskPage,
    claimCreate,
    releaseCreate,
  ]);

  const trigger = (
    <Slot ref={triggerRef} onClick={handleAddTask}>
      {children ?? (
        <Button className="hover:cursor-pointer">
          <Plus />
          New Task
        </Button>
      )}
    </Slot>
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
