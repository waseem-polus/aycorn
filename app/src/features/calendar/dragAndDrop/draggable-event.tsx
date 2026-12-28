import { motion } from "framer-motion";
import type React from "react";
import type { ReactNode } from "react";
import { useDragDrop } from "@/features/calendar/contexts/dnd-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import type { Task } from "@/types/types";

interface DraggableEventProps {
  event: Task;
  children: ReactNode;
  className?: string;
  /**
   * The day of this piece of the event. A multi-day event is drawn once per
   * day, and a drop moves it by the distance from the piece that was grabbed.
   * Omit it to have the drop set the start date.
   */
  segmentDate?: Date;
  style?: React.CSSProperties;
}

export function DraggableEvent({
  event,
  children,
  className,
  segmentDate,
  style,
}: DraggableEventProps) {
  const { startDrag, endDrag, isDragging, draggedEvent } = useDragDrop();
  const { reschedulable } = useCalendarHost();

  const isCurrentlyDragged = isDragging && draggedEvent?.ID === event.ID;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  // Calendars placing tasks by a historical date (created, completed, …)
  // are read-only: the task still opens, it just can't be moved.
  if (!reschedulable) {
    return (
      <div
        className={className}
        style={style}
        data-task-card=""
        onClick={handleClick}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={`${className || ""} ${isCurrentlyDragged ? "opacity-50 cursor-grabbing" : "cursor-grab"}`}
      draggable
      style={style}
      // Without this, PageContent's SelectionArea draws a selection rectangle
      // while the event is being dragged.
      data-task-card=""
      onClick={(e: React.MouseEvent<HTMLDivElement>) => handleClick(e)}
      onDragStart={(e) => {
        (e as DragEvent).dataTransfer!.setData(
          "text/plain",
          event.ID.toString(),
        );
        startDrag(event, segmentDate);
      }}
      onDragEnd={() => {
        endDrag();
      }}
    >
      {children}
    </motion.div>
  );
}
