import { useContext, useId } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskContext } from "@/contexts/task/TaskContext";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useProjectWorkflowSettingsQuery } from "@/features/settings/project-workflow/queries/useProjectWorkflowSettingsQuery";
import { StageIcon } from "@/features/stage/stage-visual";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import { TaskProperty } from "@/features/task/properties/task-property";
import { useChangeTaskRelationshipMutation } from "@/features/task/relationships/queries/useChangeTaskRelationshipMutation";
import { useTaskRelationshipTypesQuery } from "@/features/task/relationships/queries/useTaskRelationshipTypesQuery";
import { useUpdateLinkedTaskMutation } from "@/features/task/relationships/queries/useUpdateLinkedTaskMutation";
import {
  linkValue,
  parseLinkValue,
  relationshipTypeIcon,
  relationshipTypeOptionGroups,
} from "@/features/task/relationships/relationship-type-options";
import { capitalize } from "@/features/task/relationships/relationships-grouping";
import { LinkedTaskAssignee } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-assignee";
import {
  PRIORITIES,
  type Priority,
  type TaskRelationship,
} from "@/types/types";

type Props = {
  relationship: TaskRelationship;
  /** Undefined while the linked task loads; links don't carry it. */
  assignee: string | undefined;
};

/** The few properties worth changing from another task; each saves as it changes. */
export function LinkedTaskProperties({ relationship, assignee }: Props) {
  const {
    ID: linkId,
    Type: type,
    Direction: direction,
    Other: task,
  } = relationship;
  const { state: currentTask } = useContext(TaskContext);
  const id = useId();

  // Its stages are its own project's, which may not be the current one.
  const { data: workflow } = useProjectWorkflowSettingsQuery(task.ProjectID);
  const { data: types = [] } = useTaskRelationshipTypesQuery();
  const updateTask = useUpdateLinkedTaskMutation();
  const changeLink = useChangeTaskRelationshipMutation();

  const changeLinkTo = (value: string) => {
    const next = parseLinkValue(value);
    const currentIsFrom = next.direction === "from";
    changeLink.mutate({
      relationshipId: linkId,
      fromTaskId: currentIsFrom ? currentTask.ID : task.ID,
      toTaskId: currentIsFrom ? task.ID : currentTask.ID,
      typeId: next.typeId,
    });
  };

  return (
    <section className="flex flex-col gap-3">
      <TaskProperty label="Link" htmlFor={`${id}-link`}>
        <DrawerSelect
          id={`${id}-link`}
          title="Link type"
          description="Pick how the current task relates to the linked one."
          aria-label="Link type"
          className="w-full"
          searchPlaceholder="Search link types…"
          groups={relationshipTypeOptionGroups(types)}
          selected={[linkValue(type.ID, direction)]}
          onSelect={(key) => changeLinkTo(String(key))}
        >
          {relationshipTypeIcon(type)}
          <span className="truncate">
            {capitalize(direction === "from" ? type.FromName : type.ToName)}
          </span>
        </DrawerSelect>
      </TaskProperty>

      <TaskProperty label="Stage" htmlFor={`${id}-stage`}>
        <DrawerSelect
          id={`${id}-stage`}
          title="Stage"
          description="Move the linked task to a stage."
          aria-label="Stage"
          className="w-full"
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
      </TaskProperty>

      <TaskProperty label="Priority" htmlFor={`${id}-priority`}>
        <DrawerSelect
          id={`${id}-priority`}
          title="Priority"
          description="Pick the linked task's priority."
          aria-label="Priority"
          className="w-full"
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
      </TaskProperty>

      <TaskProperty label="Assignee" htmlFor={`${id}-assignee`}>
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
      </TaskProperty>
    </section>
  );
}
