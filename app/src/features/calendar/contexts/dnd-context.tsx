import React, {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
  useMemo,
} from "react";
import { addDays, differenceInCalendarDays } from "date-fns";
import { toast } from "sonner";
import type { Task } from "@/types/types";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useTaskMutation } from "@/queries/useTaskMutation";
import { toApiDate } from "@/utils/date";

interface DragDropContextType {
  draggedEvent: Task | null;
  isDragging: boolean;
  startDrag: (event: Task, segmentDate?: Date) => void;
  endDrag: () => void;
  handleEventDrop: (date: Date, hour?: number, minute?: number) => void;
}

interface DndProviderProps {
  children: ReactNode;
}

const DragDropContext = createContext<DragDropContextType | undefined>(
  undefined,
);

export function DndProvider({ children }: DndProviderProps) {
  const { projectId } = useCalendarHost();
  const { update } = useTaskMutation(projectId);

  const [dragState, setDragState] = useState<{
    draggedEvent: Task | null;
    segmentDate?: Date;
    isDragging: boolean;
  }>({ draggedEvent: null, isDragging: false });

  const onEventDroppedRef = useRef<
    ((event: Task, newStartDate: Date, newEndDate: Date) => void) | null
  >(null);

  const startDrag = useCallback((event: Task, segmentDate?: Date) => {
    setDragState({ draggedEvent: event, segmentDate, isDragging: true });
  }, []);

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

  const handleEventDrop = useCallback(
    (targetDate: Date, hour?: number, minute?: number) => {
      const { draggedEvent, segmentDate } = dragState;
      if (!draggedEvent) return;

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
    [dragState, calculateNewDates, isSamePosition, endDrag],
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
