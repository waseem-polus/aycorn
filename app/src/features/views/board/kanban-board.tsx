import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";
import { AnimatePresence } from "framer-motion";
import { snapCenterToCursor } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import { KanbanItem } from "@/components/project/views/kanbanView/kanban-item";
import { isUnchangedBy } from "@/features/task/shared/shared-task-type";
import type { BoardColumn as Column } from "@/features/views/board/board-columns";
import { BoardColumn } from "@/features/views/board/kanban-board/board-column";
import {
  columnKeyOf,
  isBucketId,
} from "@/features/views/board/kanban-board/bucket-id";
import { DraggedTaskChip } from "@/features/views/board/kanban-board/dragged-task-chip";
import { DropBucketList } from "@/features/views/board/kanban-board/drop-bucket-list";
import { useIsMobile } from "@/hooks/useMobile";
import { useRestoredScroll } from "@/features/navigation/useRestoredScroll";
import { useLeavingCards } from "@/features/views/board/kanban-board/useLeavingCards";
import { useSharedSelection } from "@/hooks/useSelection";
import { useMergedRefs } from "@/hooks/useMergedRefs";
import { useTaskMutation } from "@/queries/useTaskMutation";
import type { ChecklistTask, Stage, Task } from "@/types/types";

const overlayDropAnimation: DropAnimation = {
  duration: 200,
  easing: "ease-out",
  // dnd-kit's default hides the dragged card's source while the overlay fades,
  // which leaves a hole where the card should already be.
  sideEffects: null,
  keyframes({ transform }) {
    const initial = CSS.Transform.toString(transform.initial);
    return [
      { opacity: "1", transform: initial },
      { opacity: "0", transform: `${initial} scale(0.95)` },
    ];
  },
};

/** With the drop list up, only the bucket under the finger counts. */
const bucketCollision: CollisionDetection = (args) =>
  pointerWithin({
    ...args,
    droppableContainers: args.droppableContainers.filter((c) =>
      isBucketId(String(c.id)),
    ),
  });

type Props = {
  columns: Column[];
  /** Looks up a card's stage when the columns don't already show it. */
  stages: Stage[];
  /** Cache target for the drop's update; null on cross-project boards. */
  projectId: number | null;
  /** A column's create control, for surfaces that create tasks in place. */
  renderCreate?: (column: Column) => ReactNode;
};

/**
 * A board view: columns from the view's grouping, cards dragged between them.
 * A drop writes the target column's `changes` onto the task (or the whole
 * selection, in one bulk request). Drag-move carve-out: the cards move at
 * once and revert if the server rejects it.
 *
 * On a phone only one column fits, so a drag swaps the board for a vertical
 * list of the columns to drop on.
 */
export function KanbanBoard({
  columns,
  stages,
  projectId,
  renderCreate,
}: Props) {
  const groupedByStage = columns.some((c) => "Stage" in c.changes);
  const cardStage = (task: ChecklistTask) =>
    groupedByStage ? undefined : stages.find((s) => s.ID === task.Stage);
  const { update, bulkUpdate } = useTaskMutation(projectId);
  const [draggedTask, setDraggedTask] = useState<ChecklistTask | null>(null);
  const isMobile = useIsMobile();
  const bucketListRef = useRef<HTMLUListElement>(null);
  const dropTimerRef = useRef<number>(undefined);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = useMergedRefs(
    scrollContainerRef,
    useRestoredScroll("board"),
  );
  const { shownColumns, markLeaving } = useLeavingCards(columns);
  const [lastDrop, setLastDrop] = useState<{
    taskIds: Set<number>;
    columnKey: string;
    animClass: string;
  } | null>(null);

  const preserveScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollLeft = el.scrollLeft;
    requestAnimationFrame(() => {
      el.scrollLeft = scrollLeft;
    });
  }, []);

  const columnIndexOf = (taskId: number) =>
    columns.findIndex((c) => c.tasks.some((t) => t.ID === taskId));

  const animateDrop = (
    taskIds: Set<number>,
    fromIndex: number,
    toIndex: number,
  ) => {
    const animClass =
      fromIndex < toIndex
        ? "animate-in fade-in slide-in-from-left-3 duration-200"
        : "animate-in fade-in slide-in-from-right-3 duration-200";
    setLastDrop({ taskIds, columnKey: columns[toIndex].key, animClass });
    // Long enough for the arrival ring to fade; a newer drop restarts the wait.
    window.clearTimeout(dropTimerRef.current);
    dropTimerRef.current = window.setTimeout(() => setLastDrop(null), 1500);
  };

  const { getItemProps, wrapDragStart, wrapDragEnd } = useSharedSelection();
  const allTasks = columns.flatMap((c) => c.tasks);

  const columnAt = (over: DragEndEvent["over"]) =>
    over && columns.find((c) => c.key === columnKeyOf(String(over.id)));

  // The card may land in a column that's off screen, so a phone says where it
  // went and offers to go there.
  const showColumn = (key: string) =>
    scrollContainerRef.current
      ?.querySelector(`[data-column="${key}"]`)
      ?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });

  const toastMoved = (message: string, column: Column) =>
    toast.success(message, {
      action: isMobile
        ? { label: "Show", onClick: () => showColumn(column.key) }
        : undefined,
    });

  const handleDragEnd = wrapDragEnd(
    (e: DragEndEvent) => {
      preserveScroll();
      const task = draggedTask;
      setDraggedTask(null);
      const target = columnAt(e.over);
      if (!task || !target || isUnchangedBy(task, target.changes)) return;
      const reason = target.rejects(task);
      if (reason) {
        toast.error(
          `Can't move “${task.Name || "Untitled Task"}” there. ${reason}`,
        );
        return;
      }
      animateDrop(
        new Set([task.ID]),
        columnIndexOf(task.ID),
        columns.indexOf(target),
      );
      const arrived = markLeaving([task.ID], target.key);
      update
        .mutateAsync({ ...task, ...target.changes } as Task)
        .then(() => {
          if (isMobile)
            toastMoved(
              `Moved “${task.Name || "Untitled Task"}” to ${target.label}.`,
              target,
            );
        })
        // The mutation reverts and reports its own failure.
        .catch(() => {})
        .finally(arrived);
    },
    (ids, over) => {
      preserveScroll();
      const sourceIndex = draggedTask ? columnIndexOf(draggedTask.ID) : -1;
      setDraggedTask(null);
      const target = columnAt(over);
      if (!target) return;
      const selected = allTasks.filter((t) => ids.has(t.ID.toString()));
      const moving = selected.filter(
        (t) => !isUnchangedBy(t, target.changes) && !target.rejects(t),
      );
      const refused = selected.filter(
        (t) => !isUnchangedBy(t, target.changes) && target.rejects(t),
      ).length;
      if (moving.length === 0) {
        if (refused > 0)
          toast.error(`Can't move these tasks to “${target.label}”.`);
        return;
      }
      if (sourceIndex >= 0) {
        animateDrop(
          new Set(moving.map((t) => t.ID)),
          sourceIndex,
          columns.indexOf(target),
        );
      }
      const arrived = markLeaving(
        moving.map((t) => t.ID),
        target.key,
      );
      bulkUpdate.mutate(
        { tasks: moving, changes: target.changes },
        {
          onSuccess: (result) =>
            toastMoved(
              `Moved ${result.success} task${result.success !== 1 ? "s" : ""} to ${target.label}.` +
                (refused > 0 ? ` ${refused} can't go there.` : ""),
              target,
            ),
          onError: () => toast.error("Failed moving tasks."),
          onSettled: arrived,
        },
      );
    },
  );

  const handleDragStart = wrapDragStart((e: DragStartEvent) => {
    setDraggedTask(
      (e.active.data?.current?.task as ChecklistTask | null) ?? null,
    );
  });

  const sensors = useSensors(
    useSensor(ScrollSafePointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      // Long press (300ms) on the drag handle to distinguish drag from scroll/tap.
      // Tolerance is kept at 3px — below the browser's ~4px scroll-commit threshold —
      // so event.cancelable stays true when drag activates, letting preventDefault work.
      activationConstraint: { delay: 300, tolerance: 3 },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={isMobile ? bucketCollision : rectIntersection}
      // Keep the hidden board still under the drop list; only the list scrolls.
      autoScroll={
        isMobile
          ? { canScroll: (el) => el === bucketListRef.current }
          : true
      }
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedTask(null)}
    >
      <div className="relative h-full min-h-0 min-w-0">
        <div
          ref={containerRef}
          className="flex gap-2 h-full min-h-0 min-w-0 overflow-x-auto"
        >
          {shownColumns.map((column) => (
            <BoardColumn
              key={column.key}
              column={column}
              cardStage={cardStage}
              getItemProps={getItemProps}
              lastDrop={lastDrop}
              create={renderCreate?.(column)}
            />
          ))}
        </div>
        <AnimatePresence>
          {isMobile && draggedTask && (
            <DropBucketList
              key="buckets"
              ref={bucketListRef}
              columns={shownColumns}
              task={draggedTask}
            />
          )}
        </AnimatePresence>
      </div>

      <DragOverlay
        // A phone's drop list fades out instead.
        dropAnimation={isMobile ? null : overlayDropAnimation}
        modifiers={isMobile ? [snapCenterToCursor] : undefined}
      >
        {draggedTask &&
          (isMobile ? (
            <DraggedTaskChip task={draggedTask} />
          ) : (
            <KanbanItem task={draggedTask} stage={cardStage(draggedTask)} />
          ))}
      </DragOverlay>
    </DndContext>
  );
}
