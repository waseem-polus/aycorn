import { useId } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useProjectWorkflowSettingsQuery } from "@/features/settings/project-workflow/queries/useProjectWorkflowSettingsQuery";
import { StageIcon } from "@/features/stage/stage-visual";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import { useUpdateLinkedTaskMutation } from "@/features/task/relationships/queries/useUpdateLinkedTaskMutation";
import { LinkedTaskAssignee } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-assignee";
import { LinkedTaskField } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-field";
import { PRIORITIES, type Priority, type RelatedTask } from "@/types/types";

// As tall as the assignee field below them.
const SELECT_CLASS = "h-12 w-full";

type Props = {
  task: RelatedTask;
  /** Undefined while the linked task loads; links don't carry it. */
  assignee: string | undefined;
};

/** The few properties worth changing from another task; each saves as it changes. */
export function LinkedTaskProperties({ task, assignee }: Props) {
  const id = useId();
  // Its stages are its own project's, which may not be the current one.
  const { data: workflow } = useProjectWorkflowSettingsQuery(task.ProjectID);
  const updateTask = useUpdateLinkedTaskMutation();

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <LinkedTaskField label="Priority" htmlFor={`${id}-priority`}>
          <DrawerSelect
            id={`${id}-priority`}
            title="Priority"
            description="Pick the linked task's priority."
            aria-label="Priority"
            className={SELECT_CLASS}
            searchable={false}
            options={PRIORITIES.map((priority) => ({
              key: priority,
              label: priority,
              lead: <TaskPriorityIcon variant={priority} />,
            }))}
            selected={[task.Priority]}
            onSelect={(key) =>
              updateTask.mutate({
                taskId: task.ID,
                changes: { Priority: key as Priority },
              })
            }
          >
            <TaskPriorityIcon variant={task.Priority} />
            <span className="truncate">{task.Priority}</span>
          </DrawerSelect>
        </LinkedTaskField>

        <LinkedTaskField label="Stage" htmlFor={`${id}-stage`}>
          <DrawerSelect
            id={`${id}-stage`}
            title="Stage"
            description="Move the linked task to a stage."
            aria-label="Stage"
            className={SELECT_CLASS}
            searchPlaceholder="Search stages…"
            disabled={!workflow}
            options={workflow?.Stages.map((stage) => ({
              key: stage.ID,
              label: stage.Name,
              lead: <StageIcon stage={stage} />,
            }))}
            selected={[task.Stage.ID]}
            onSelect={(key) =>
              updateTask.mutate({
                taskId: task.ID,
                changes: { Stage: Number(key) },
              })
            }
          >
            <StageIcon stage={task.Stage} />
            <span className="truncate">{task.Stage.Name}</span>
          </DrawerSelect>
        </LinkedTaskField>
      </div>

      <LinkedTaskField label="Assignee" htmlFor={`${id}-assignee`}>
        {assignee === undefined ? (
          <Skeleton className="h-12 w-full" />
        ) : (
          <LinkedTaskAssignee
            id={`${id}-assignee`}
            value={assignee}
            onSave={(next) =>
              updateTask.mutate({
                taskId: task.ID,
                changes: { Assignee: next },
              })
            }
          />
        )}
      </LinkedTaskField>
    </div>
  );
}
