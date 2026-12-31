import {
  differenceInCalendarDays,
  endOfWeek,
  isSameDay,
  parseISO,
  startOfDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useDragDrop } from "@/features/calendar/contexts/dnd-context";
import { DraggableEvent } from "@/features/calendar/dragAndDrop/draggable-event";
import { formatTime } from "@/features/calendar/helpers";
import { MonthResizeContext } from "@/features/calendar/views/monthView/month-resize-context";
import { ResizeHandle } from "@/features/calendar/views/monthView/resize-handle";
import { MonthMotionContext } from "@/features/calendar/views/monthView/month-motion-context";
import { useMonthHighlight } from "@/features/calendar/views/monthView/month-highlight-context";
import {
  getTaskEndDate,
  getTaskStartDate,
  getTaskTime,
} from "@/features/calendar/interfaces";
import { useAllStagesQuery } from "@/features/stage/queries/useAllStagesQuery";
import { subtaskProgress } from "@/features/task/relationships/subtask-progress";
import { SubtaskProgressIndicator } from "@/features/task/relationships/subtask-progress-indicator";
import { UnresolvedBlockersBadge } from "@/features/task/relationships/unresolved-blockers-badge";
import { TypePriorityMark } from "@/features/task/shared/type-priority-mark";
import { useOpenTaskDrawer } from "@/features/task/task-drawer/useOpenTaskDrawer";
import { StageFact } from "@/features/task/task-row/stage-fact";
import { selectedItemClasses, useSharedSelection } from "@/hooks/useSelection";
import { cn } from "@/lib/utils";
import type { ChecklistTask } from "@/types/types";

/**
 * A task on the month grid: one card stretched across its days in a week. The
 * type and priority mark and the name sit over the stage, subtask progress and
 * the count of unresolved blockers, and a chevron at either end marks a task
 * that began in an earlier week or carries on into the next.
 *
 * The day cell renders this only on the first day the task has in each week.
 */
export function MonthTaskCard({
  task,
  cellDate,
  previewStyle,
}: {
  task: ChecklistTask;
  cellDate: Date;
  /** Places the card while it's being resized, easing between sizes. */
  previewStyle?: CSSProperties;
}) {
  const { dateField, reschedulable } = useCalendarHost();
  const { use24HourFormat } = useCalendar();
  const openTask = useOpenTaskDrawer(task);
  const { data: stages } = useAllStagesQuery();
  const passThrough = useDragPassThrough();
  const { highlightedId, setHighlightedId } = useMonthHighlight();
  const { arrived } = useContext(MonthMotionContext);
  const { resizing } = useContext(MonthResizeContext);
  const isResizing = resizing?.task.ID === task.ID && !!resizing.pointer;
  const highlight = () => setHighlightedId(task.ID);
  const unhighlight = () => setHighlightedId(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { getItemProps } = useSharedSelection();
  const itemProps = getItemProps(task.ID.toString());

  // The card holds the blockers button, so it can't be a button itself. Only
  // keys pressed on the card are claimed, leaving the badge its own.
  const openFromKey = (e: KeyboardEvent) => {
    if (e.target !== cardRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    openTask();
  };
  useHotkeys(
    [
      { hotkey: "Enter", callback: openFromKey },
      { hotkey: "Space", callback: openFromKey },
    ],
    { target: cardRef, preventDefault: false, stopPropagation: false },
  );

  const itemStart = startOfDay(parseISO(getTaskStartDate(task, dateField)));
  const itemEnd = startOfDay(parseISO(getTaskEndDate(task, dateField)));
  const isFirstDay = isSameDay(cellDate, itemStart);

  const weekEnd = startOfDay(endOfWeek(cellDate));
  const continuesAfter = itemEnd > weekEnd;
  const days =
    differenceInCalendarDays(continuesAfter ? weekEnd : itemEnd, cellDate) + 1;

  // A single day is stamped with its start; a longer task with its end.
  const time = continuesAfter
    ? null
    : getTaskTime(
        task,
        dateField,
        isSameDay(itemStart, itemEnd) ? "start" : "end",
      );

  const stage = stages?.find((s) => s.ID === task.Stage);
  const name = task.Name || "Untitled Task";
  const subtasks = subtaskProgress(task);

  // Margins inset the card from the cells, except on a side where the task
  // runs on into another week. Each day past the first adds a column and the
  // border before it. Sunday's cell has no border, so its 100% already is one.
  const borders = cellDate.getDay() === 0 ? 0 : days - 1;
  const left = isFirstDay ? 8 : 0;
  const right = continuesAfter ? 0 : 8;

  return (
    <DraggableEvent
      event={task}
      // Pressing an edge must not also start dragging the whole card.
      disabled={!!resizing}
      className={cn(
        "relative z-10",
        previewStyle &&
          "transition-[width,margin-left,opacity,visibility] duration-150 ease-out motion-reduce:transition-none",
        passThrough ? "pointer-events-none" : "pointer-events-auto",
      )}
      style={
        previewStyle ?? {
          marginLeft: left,
          width: `calc(${days * 100}% + ${borders - left - right}px)`,
        }
      }
    >
      <div className="relative">
        <div
          ref={cardRef}
          tabIndex={0}
          aria-label={name}
          {...itemProps}
          onClick={(e) => {
            itemProps.onClick(e);
            openTask(e);
          }}
          className={cn(
            itemProps.className,
            selectedItemClasses(),
            "flex h-14 items-center gap-1 overflow-hidden rounded-lg border border-border bg-background px-1.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            reschedulable ? "cursor-grab" : "cursor-pointer",
            // Mixed, not see-through: the card covers the borders of the days
            // it spans.
            highlightedId === task.ID &&
              "bg-[color-mix(in_oklab,var(--accent)_50%,var(--background))]",
            !isFirstDay && "rounded-l-none border-l-0",
            continuesAfter && "rounded-r-none border-r-0",
            arrived.has(task.ID) && "animate-card-arrived",
            isResizing && "border-primary ring-2 ring-primary",
          )}
          onPointerEnter={highlight}
          onPointerLeave={unhighlight}
          onFocus={highlight}
          onBlur={unhighlight}
          // A dragged card moves out from under the pointer without leaving it.
          onDragStart={unhighlight}
        >
          {!isFirstDay && (
            <ChevronLeft
              aria-label="Continued from last week"
              className="size-4 shrink-0 text-muted-foreground"
            />
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex min-w-0 items-center gap-2">
              <TypePriorityMark
                type={task.Type}
                priority={task.Priority}
                size="md"
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    className={cn(
                      "min-w-0 truncate text-sm font-medium",
                      !task.Name && "text-muted-foreground italic",
                    )}
                  >
                    {name}
                  </span>
                </TooltipTrigger>
                <TooltipContent>{name}</TooltipContent>
              </Tooltip>
            </span>
            <span
              className={cn(
                "@container flex h-5 min-w-0 items-center gap-1",
                // No room for the stage's name beside both counts in one day:
                // show its icon rather than a sliver of the name.
                (subtasks || task.UnresolvedBlockers > 0) &&
                  "@max-[12rem]:[&_.truncate]:hidden",
              )}
            >
              {stage && <StageFact stage={stage} />}
              <UnresolvedBlockersBadge
                opensTask
                taskId={task.ID}
                count={task.UnresolvedBlockers}
                size="sm"
              />
              {subtasks && (
                <SubtaskProgressIndicator
                  opensTask
                  taskId={task.ID}
                  done={subtasks.done}
                  total={subtasks.total}
                  size="sm"
                />
              )}
              {time && (
                <span className="ml-auto hidden shrink-0 text-xs text-muted-foreground @3xs:block">
                  {formatTime(time, use24HourFormat)}
                </span>
              )}
            </span>
          </span>
          {continuesAfter && (
            <ChevronRight
              aria-label="Continues next week"
              className="size-4 shrink-0 text-muted-foreground"
            />
          )}
        </div>
        {/* Drawn in the card's margin, so they never cover what's in it. */}
        {reschedulable && isFirstDay && (
          <ResizeHandle task={task} edge="start" />
        )}
        {reschedulable && !continuesAfter && (
          <ResizeHandle task={task} edge="end" />
        )}
      </div>
    </DraggableEvent>
  );
}

/**
 * True while a calendar drag is under way, so cards let the drop reach the day
 * underneath them (a card belongs to its first day's cell). Delayed a tick:
 * browsers cancel a drag whose source stops taking the pointer as it starts.
 */
function useDragPassThrough() {
  const { isDragging } = useDragDrop();
  const [passThrough, setPassThrough] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setPassThrough(isDragging));
    return () => clearTimeout(timeout);
  }, [isDragging]);

  return passThrough;
}
