import React, {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
  useMemo,
} from "react";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import { toast } from "sonner";
import type { Task } from "@/types/types";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useSharedSelection } from "@/hooks/useSelection";
import { useTaskMutation } from "@/queries/useTaskMutation";
import { pluralize } from "@/utils/pluralize";
import { toApiDate } from "@/utils/date";

interface DragDropContextType {
  draggedEvent: Task | null;
  isDragging: boolean;
  startDrag: (event: Task, segmentDate?: Date) => void;
  endDrag: () => void;
  handleEventDrop: (date: Date, hour?: number, minute?: number) => void;
}

interface DndProviderProps {
  /** The tasks on the calendar, to look up the rest of a dragged selection. */
  tasks: Task[];
  children: ReactNode;
}

const DragDropContext = createContext<DragDropContextType | undefined>(
  undefined,
);

export function DndProvider({ tasks, children }: DndProviderProps) {
  const { projectId } = useCalendarHost();
  const { update, bulkSchedule } = useTaskMutation(projectId);
  const { selectedIds, clearSelection } = useSharedSelection();

  const [dragState, setDragState] = useState<{
    draggedEvent: Task | null;
    segmentDate?: Date;
    isDragging: boolean;
  }>({ draggedEvent: null, isDragging: false });

  const onEventDroppedRef = useRef<
    ((event: Task, newStartDate: Date, newEndDate: Date) => void) | null
  >(null);

  const startDrag = useCallback(
    (event: Task, segmentDate?: Date) => {
      // Dragging a task outside the selection drops the selection, as on a board.
      if (!selectedIds.has(event.ID.toString())) clearSelection();
      setDragState({ draggedEvent: event, segmentDate, isDragging: true });
    },
    [selectedIds, clearSelection],
  );

  const endDrag = useCallback(() => {
    setDragState({ draggedEvent: null, isDragging: false });
  }, []);

  // Moves by whole calendar days, not elapsed time: across a daylight saving
  // change a day is 23 or 25 hours, and both ends must keep their wall-clock time.
  const calculateNewDates = useCallback(
    (
      event: Task,
      targetDate: Date,
      segmentDate?: Date,
      hour?: number,
      minute?: number,
    ) => {
      const originalStart = new Date(
        event.TimePlannedStart ?? event.TimeCreated,
      );
      const originalEnd = new Date(
        event.TimePlannedEnd ?? event.TimePlannedStart ?? event.TimeCreated,
      );
      const days = differenceInCalendarDays(
        targetDate,
        segmentDate ?? originalStart,
      );
      const shiftedStart = addDays(originalStart, days);
      const shiftedEnd = addDays(originalEnd, days);

      // A drop on a time slot also sets the start time; the end follows it.
      const newStart = new Date(shiftedStart);
      if (hour !== undefined) newStart.setHours(hour, minute || 0, 0, 0);
      const timeChange = newStart.getTime() - shiftedStart.getTime();

      return {
        newStart,
        newEnd: new Date(shiftedEnd.getTime() + timeChange),
      };
    },
    [],
  );

  const isSamePosition = useCallback((date1: Date, date2: Date) => {
    return date1.getTime() === date2.getTime();
  }, []);

  // A dragged selection gathers on the drop day: every task starts there,
  // keeping its own time and length.
  const moveSelection = useCallback(
    (targetDate: Date) => {
      const schedules = tasks
        .filter((t) => selectedIds.has(t.ID.toString()))
        .map((t) => {
          const { newStart, newEnd } = calculateNewDates(t, targetDate);
          return {
            id: t.ID,
            timePlannedStart: toApiDate(newStart),
            timePlannedEnd: toApiDate(newEnd),
          };
        });
      const day = format(targetDate, "MMM d");
      bulkSchedule.mutate(schedules, {
        onSuccess: (result) =>
          toast.success(
            result.success === 0
              ? `Those tasks already start on ${day}.`
              : `Moved ${pluralize(result.success, "task")} to ${day}.`,
          ),
        onError: () => toast.error("Failed to move tasks"),
      });
      clearSelection();
    },
    [tasks, selectedIds, calculateNewDates, bulkSchedule, clearSelection],
  );

  const handleEventDrop = useCallback(
    (targetDate: Date, hour?: number, minute?: number) => {
      const { draggedEvent, segmentDate } = dragState;
      if (!draggedEvent) return;

      // Only day drops move a selection; time slots belong to the week view,
      // which has no multi-select.
      if (
        hour === undefined &&
        selectedIds.size > 1 &&
        selectedIds.has(draggedEvent.ID.toString())
      ) {
        moveSelection(targetDate);
        endDrag();
        return;
      }

      const { newStart, newEnd } = calculateNewDates(
        draggedEvent,
        targetDate,
        segmentDate,
        hour,
        minute,
      );
      const originalStart = new Date(
        draggedEvent.TimePlannedStart ?? draggedEvent.TimeCreated,
      );

      if (isSamePosition(originalStart, newStart)) {
        endDrag();
        return;
      }

      const callback = onEventDroppedRef.current;
      if (callback) {
        // A drop on a time slot gives an all-day task a time.
        const dropped =
          hour === undefined
            ? draggedEvent
            : {
                ...draggedEvent,
                HasTimePlannedStart: true,
                HasTimePlannedEnd: true,
              };
        callback(dropped, newStart, newEnd);
      }
      endDrag();
    },
    [
      dragState,
      selectedIds,
      moveSelection,
      calculateNewDates,
      isSamePosition,
      endDrag,
    ],
  );

  const handleEventUpdate = useCallback(
    (event: Task, newStartDate: Date, newEndDate: Date) => {
      const updatedEvent = {
        ...event,
        TimePlannedStart: toApiDate(newStartDate),
        TimePlannedEnd: toApiDate(newEndDate),
      };
      update.mutate(updatedEvent, {
        onSuccess: () => toast.success("Task updated successfully"),
        onError: () => toast.error("Failed to update task"),
      });
    },
    [update],
  );

  React.useEffect(() => {
    onEventDroppedRef.current = handleEventUpdate;
  }, [handleEventUpdate]);

  const contextValue = useMemo(
    () => ({
      draggedEvent: dragState.draggedEvent,
      isDragging: dragState.isDragging,
      startDrag,
      endDrag,
      handleEventDrop,
    }),
    [dragState, startDrag, endDrag, handleEventDrop],
  );

  return (
    <DragDropContext.Provider value={contextValue}>
      {children}
    </DragDropContext.Provider>
  );
}

export function useDragDrop() {
  const context = useContext(DragDropContext);
  if (!context) {
    throw new Error("useDragDrop must be used within a DragDropProvider");
  }
  return context;
}
