import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import {
  LinkIcon,
  Maximize2Icon,
  PanelRightIcon,
  UnlinkIcon,
} from "lucide-react";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@/components/ui/context-menu";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import { StageIcon } from "@/features/stage/stage-visual";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { useEnclosingTaskDrawer } from "@/features/task/task-drawer/enclosing-task-drawer-context";
import { useProjectWorkflowSettingsQuery } from "@/features/settings/project-workflow/queries/useProjectWorkflowSettingsQuery";
import { useTaskRelationshipTypesQuery } from "@/features/task/relationships/queries/useTaskRelationshipTypesQuery";
import { useDeleteTaskRelationshipMutation } from "@/features/task/relationships/queries/useDeleteTaskRelationshipMutation";
import { useChangeTaskRelationshipMutation } from "@/features/task/relationships/queries/useChangeTaskRelationshipMutation";
import { useUpdateLinkedTaskMutation } from "@/features/task/relationships/queries/useUpdateLinkedTaskMutation";
import { capitalize } from "@/features/task/relationships/relationships-grouping";
import {
  PRIORITIES,
  RELATIONSHIP_BEHAVIORS,
  type Priority,
  type TaskRelationship,
} from "@/types/types";

// Stages rarely change while a menu is open; don't refetch on every right-click.
const STAGES_STALE_TIME = 60_000;

type Direction = TaskRelationship["Direction"];
const linkValue = (typeId: number, direction: Direction) =>
  `${typeId}-${direction}`;

/**
 * Right-click menu for a linked-task row: open the linked task, edit its
 * status and priority in place, change the link's type, or remove the link.
 * Mounted only while the menu is open, so its queries run on demand.
 */
export function RelationshipTaskMenu({
  taskId,
  relationship,
  onLeave,
}: {
  /** The task whose links are listed, not the linked one. */
  taskId: number;
  relationship: TaskRelationship;
  /** Runs before the linked task opens, e.g. to close a popover. */
  onLeave?: () => void;
}) {
  const task = relationship.Other;
  const navigate = useNavigate();
  const { openTask } = useTaskDrawer();
  const enclosingDrawer = useEnclosingTaskDrawer();

  const { data: workflow } = useProjectWorkflowSettingsQuery(task.ProjectID, {
    staleTime: STAGES_STALE_TIME,
  });
  const { data: relationshipTypes = [] } = useTaskRelationshipTypesQuery();

  const updateTask = useUpdateLinkedTaskMutation();
  const changeLink = useChangeTaskRelationshipMutation();
  const deleteLink = useDeleteTaskRelationshipMutation();

  const typesByBehavior = useMemo(
    () =>
      RELATIONSHIP_BEHAVIORS.map((behavior) => ({
        behavior,
        types: relationshipTypes.filter((t) => t.Behavior === behavior),
      })).filter((group) => group.types.length > 0),
    [relationshipTypes],
  );

  // Closing the enclosing drawer first lets it save pending edits.
  const openFullPage = () => {
    onLeave?.();
    enclosingDrawer?.close();
    navigate({ to: "/task/$taskId", params: { taskId: String(task.ID) } });
  };
  const openInDrawer = () => {
    onLeave?.();
    enclosingDrawer?.close();
    openTask(task.ID);
  };

  const changeLinkTo = (value: string) => {
    const [typeId, direction] = value.split("-") as [string, Direction];
    // Direction is from the current task's side, as in the Add picker.
    const currentIsFrom = direction === "from";
    changeLink.mutate({
      relationshipId: relationship.ID,
      fromTaskId: currentIsFrom ? taskId : task.ID,
      toTaskId: currentIsFrom ? task.ID : taskId,
      typeId: Number(typeId),
    });
  };

  return (
    <ContextMenuContent className="w-52">
      <ContextMenuItem onSelect={openFullPage}>
        <Maximize2Icon />
        Open full page
      </ContextMenuItem>
      <ContextMenuItem onSelect={openInDrawer}>
        <PanelRightIcon />
        Open in side drawer
      </ContextMenuItem>

      <ContextMenuSeparator />

      <ContextMenuSub>
        <ContextMenuSubTrigger>
          <StageIcon stage={task.Stage} className="size-4" />
          Status
        </ContextMenuSubTrigger>
        <ContextMenuSubContent className="w-48">
          {workflow ? (
            <ContextMenuRadioGroup
              value={String(task.Stage.ID)}
              onValueChange={(id) =>
                updateTask.mutate({
                  taskId: task.ID,
                  changes: { Stage: Number(id) },
                })
              }
            >
              {workflow.Stages.map((stage) => (
                <ContextMenuRadioItem key={stage.ID} value={String(stage.ID)}>
                  <StageIcon stage={stage} className="size-4" />
                  {stage.Name}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          ) : (
            <ContextMenuLabel className="font-normal text-muted-foreground">
              Loading…
            </ContextMenuLabel>
          )}
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSub>
        <ContextMenuSubTrigger>
          <TaskPriorityIcon variant={task.Priority} />
          Priority
        </ContextMenuSubTrigger>
        <ContextMenuSubContent className="w-40">
          <ContextMenuRadioGroup
            value={task.Priority}
            onValueChange={(priority) =>
              updateTask.mutate({
                taskId: task.ID,
                changes: { Priority: priority as Priority },
              })
            }
          >
            {PRIORITIES.map((priority) => (
              <ContextMenuRadioItem key={priority} value={priority}>
                <TaskPriorityIcon variant={priority} />
                {priority}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSub>
        <ContextMenuSubTrigger>
          <DynamicIcon
            name={relationship.Type.Icon as IconName}
            className={stageStrokeClass(relationship.Type.Color)}
            fallback={() => <LinkIcon />}
          />
          Link type
        </ContextMenuSubTrigger>
        <ContextMenuSubContent className="w-52 max-h-80 overflow-y-auto">
          <ContextMenuRadioGroup
            value={linkValue(relationship.Type.ID, relationship.Direction)}
            onValueChange={changeLinkTo}
          >
            {typesByBehavior.map(({ behavior, types }, i) => (
              <div key={behavior}>
                {i > 0 && <ContextMenuSeparator />}
                <ContextMenuLabel className="text-xs text-muted-foreground">
                  {capitalize(behavior)}
                </ContextMenuLabel>
                {types.flatMap((type) =>
                  (["from", "to"] as const).map((direction) => (
                    <ContextMenuRadioItem
                      key={linkValue(type.ID, direction)}
                      value={linkValue(type.ID, direction)}
                    >
                      <DynamicIcon
                        name={type.Icon as IconName}
                        className={cn(stageStrokeClass(type.Color))}
                        fallback={() => <LinkIcon />}
                      />
                      {capitalize(
                        direction === "from" ? type.FromName : type.ToName,
                      )}
                    </ContextMenuRadioItem>
                  )),
                )}
              </div>
            ))}
          </ContextMenuRadioGroup>
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSeparator />

      <ContextMenuItem
        variant="destructive"
        onSelect={() =>
          deleteLink.mutate({
            relationshipId: relationship.ID,
            taskId,
            otherTaskId: task.ID,
          })
        }
      >
        <UnlinkIcon />
        Remove link
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
