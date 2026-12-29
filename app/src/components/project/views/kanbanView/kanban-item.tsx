import { TypePriorityMark } from "@/features/task/shared/type-priority-mark";
import { AssigneeFact } from "@/features/task/task-row/assignee-fact";
import { ScheduledFact } from "@/features/task/task-row/scheduled-fact";
import { isOverdue } from "@/features/task/task-row/is-overdue";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { GripVertical } from "lucide-react";
import { UnresolvedBlockersBadge } from "@/features/task/relationships/unresolved-blockers-badge";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { StageFact } from "@/features/task/task-row/stage-fact";
import type { ChecklistTask, Stage } from "@/types/types";
import { useDraggableItem } from "@/hooks/useDraggableItem";
import { selectedItemClasses } from "@/hooks/useSelection";
import { cn } from "@/lib/utils";
import { useContext } from "react";
import { useOpenTaskDrawer } from "@/features/task/task-drawer/useOpenTaskDrawer";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { SubtaskProgressIndicator } from "@/features/task/relationships/subtask-progress-indicator";
import { subtaskProgress as getSubtaskProgress } from "@/features/task/relationships/subtask-progress";

type DragListeners = Record<string, (e: React.SyntheticEvent) => void>;

export function KanbanItem({
  task,
  stage,
  getItemProps,
  animClass,
}: {
  task: ChecklistTask;
  /** Set when the columns aren't stages, so the card has to name its own. */
  stage?: Stage;
  getItemProps?: (
    id: string,
    opts?: { listeners?: DragListeners },
  ) => Record<string, unknown>;
  animClass?: string;
}) {
  const { setNodeRef, style, listeners, attributes } = useDraggableItem(
    task.ID.toString(),
    { task },
  );

  // Split listeners by sensor: onPointerDown (PointerSensor) stays on the card for
  // desktop whole-card drag; onTouchStart (TouchSensor) goes to the mobile handle
  // which has touch-action:none so the browser won't intercept it for scrolling.
  const { onTouchStart, ...pointerListeners } = (listeners ?? {}) as {
    onTouchStart?: React.TouchEventHandler;
  } & DragListeners;

  const itemProps = getItemProps?.(task.ID.toString(), {
    listeners: pointerListeners as DragListeners | undefined,
  });
  const itemClassName = (itemProps?.className as string | undefined) ?? "";

  const { Checklists } = useContext(ProjectContext);
  const openTask = useOpenTaskDrawer(task);

  const subtaskProgress = getSubtaskProgress(task);

  return (
    <Item
      asChild
      className="border border-border bg-background rounded-lg w-full box-border gap-0 p-0"
    >
      <a
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...itemProps}
        onClick={(e) => {
          (itemProps?.onClick as React.MouseEventHandler | undefined)?.(e);
          openTask(e);
        }}
        data-task-card=""
        className={cn(
          "overflow-clip select-none",
          selectedItemClasses(),
          itemClassName,
          animClass,
        )}
      >
        <ItemContent className="flex min-w-0 basis-full flex-col gap-4 p-4">
          <div className="w-full flex flex-col gap-2 min-w-0">
            {/* With no checklist or stage, the row is only the touch handle. */}
            <div
              className={cn(
                "flex items-center gap-2 min-w-0",
                Checklists.length <= 1 &&
                  !stage &&
                  "hidden pointer-coarse:flex",
              )}
            >
              {Checklists.length > 1 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="flex min-w-0">
                      <ChecklistFact checklistName={task.ChecklistName} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {task.ChecklistName || "Untitled Checklist"}
                  </TooltipContent>
                </Tooltip>
              )}
              <span className="ml-auto flex min-w-0 max-w-3/5 items-center justify-end gap-2">
                {stage && <StageFact stage={stage} />}
                <button
                  type="button"
                  data-drag-handle=""
                  aria-label="Drag to reorder"
                  onTouchStart={onTouchStart}
                  style={{ touchAction: "none" }}
                  className="hidden pointer-coarse:flex shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground -mr-1"
                >
                  <GripVertical className="size-4" />
                </button>
              </span>
            </div>
            <div className="flex items-start gap-2 min-w-0">
              <TypePriorityMark type={task.Type} priority={task.Priority} />
              <ItemTitle
                className={cn(
                  "flex-1 min-w-0",
                  task.Name === "" && "text-muted-foreground",
                )}
              >
                {task.Name !== "" ? task.Name : "Untitled Task"}
              </ItemTitle>
            </div>
          </div>

          <UnresolvedBlockersBadge
            opensTask
            taskId={task.ID}
            count={task.UnresolvedBlockers}
            variant="block"
          />

          {subtaskProgress && (
            <SubtaskProgressIndicator
              opensTask
              taskId={task.ID}
              done={subtaskProgress.done}
              total={subtaskProgress.total}
              variant="card"
              compact={task.UnresolvedBlockers > 0}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0 border-t border-border/60 pt-3">
            <AssigneeFact assignee={task.Assignee} />
            <ScheduledFact
              start={task.TimePlannedStart}
              end={task.TimePlannedEnd}
              hasStartTime={task.HasTimePlannedStart}
              hasEndTime={task.HasTimePlannedEnd}
              overdue={isOverdue(task)}
              completed={task.TimeCompleted}
              className="shrink-0"
            />
          </div>
        </ItemContent>

      </a>
    </Item>
  );
}
