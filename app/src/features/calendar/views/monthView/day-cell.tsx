import {
  differenceInCalendarWeeks,
  format,
  isSameDay,
  isSunday,
  isToday,
  parseISO,
  startOfDay,
} from "date-fns";
import { motion } from "framer-motion";
import { useMemo, useCallback } from "react";

import { cn } from "@/lib/utils";
import { transition } from "@/features/calendar/animations";
import { EventListDialog } from "@/features/calendar/dialogs/events-list-dialog";
import { DroppableArea } from "@/features/calendar/dragAndDrop/droppable-area";
import { getMonthCellEvents } from "@/features/calendar/helpers";
import { getTaskStartDate } from "@/features/calendar/interfaces";
import { MonthCardMotion } from "@/features/calendar/views/monthView/month-card-motion";
import { useIsMobile } from "@/hooks/useMobile";
import type { ICalendarCell } from "@/features/calendar/interfaces";
import type { ChecklistTask } from "@/types/types";
import { MonthTaskCard } from "@/features/calendar/views/monthView/month-task-card";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";

interface IProps {
  cell: ICalendarCell;
  events: ChecklistTask[];
  eventPositions: Record<string, number>;
}

/** How many tasks a day can hold before a phone shows a "+n" count. */
const MOBILE_UNCOUNTED_EVENTS = 3;

export function DayCell({ cell, events, eventPositions }: IProps) {
  const { day, currentMonth, date } = cell;
  const isMobile = useIsMobile();
  const { renderDayCreate, dateField, reschedulable } = useCalendarHost();

  const cellEvents = useMemo(
    () => getMonthCellEvents(date, events, eventPositions, dateField),
    [date, events, eventPositions, dateField],
  );

  // Memoize event rendering for each position with animation
  const renderEventAtPosition = useCallback(
    (position: number) => {
      const event = cellEvents.find((e) => e.position === position);
      // Holds a free row open, so cards spanning several days stay level.
      if (!event) return <div key={`empty-${position}`} className="h-14" />;
      // Days a card only spans hold its row open underneath it.
      const drawsCard =
        date.getDay() === 0 ||
        isSameDay(date, parseISO(getTaskStartDate(event, dateField)));
      if (!drawsCard) return <div key={`span-${event.ID}`} className="h-14" />;

      return (
        <MonthCardMotion
          key={`event-${event.ID}-${position}`}
          taskId={event.ID}
          segment={differenceInCalendarWeeks(
            date,
            parseISO(getTaskStartDate(event, dateField)),
          )}
          delay={Math.min(position, 3) * 0.1}
        >
          <MonthTaskCard
            task={event}
            cellDate={startOfDay(date)}
            dimmed={!currentMonth}
          />
        </MonthCardMotion>
      );
    },
    [cellEvents, date, currentMonth, dateField],
  );

  const rowCount = Math.max(0, ...cellEvents.map((e) => e.position + 1));
  const showMoreCount = cellEvents.length - MOBILE_UNCOUNTED_EVENTS;

  const showDayCreate = !isMobile && reschedulable && !!renderDayCreate;

  const showMobileMore = isMobile && currentMonth && showMoreCount > 0;

  const cellContent = useMemo(
    () => (
      <motion.div
        className={cn(
          // One floor for every week: past it, a week is only as tall as the
          // tasks on its busiest day.
          "flex flex-col gap-1 border-l border-b border-border/50 group md:min-h-32",
          isSunday(date) && "border-l-0",
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
      >
        <DroppableArea
          date={date}
          allowDragSelect
          className="w-full flex-1 py-2"
        >
          <motion.div className="flex px-1 align-middle w-full md:px-2">
            {showDayCreate && (
              <motion.span className="ml-auto flex justify-center items-center group">
                {renderDayCreate?.(date)}
              </motion.span>
            )}

            <motion.span
              className={cn(
                "flex h-6 items-center gap-1 text-xs font-semibold",
                showDayCreate ? "ml-1" : "ml-auto",
                // The next or previous month's 1st is dimmed less, so the
                // change of month still reads.
                !currentMonth && (day === 1 ? "opacity-50" : "opacity-20"),
              )}
            >
              {day === 1 && <span>{format(date, "MMM")}</span>}
              <span
                className={cn(
                  isToday(date) &&
                    "flex size-6 translate-x-1 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground",
                )}
              >
                {day}
              </span>
            </motion.span>
          </motion.div>

          <motion.div className="pointer-events-none flex h-fit gap-1 px-2 mt-1 md:flex-col md:gap-1.5 md:px-0">
            {!isMobile &&
              Array.from({ length: rowCount }, (_, position) =>
                renderEventAtPosition(position),
              )}
          </motion.div>

          {showMobileMore && (
            <div className="flex justify-end items-end mx-2">
              <span className="text-[0.6rem] font-semibold text-accent-foreground">
                +{showMoreCount}
              </span>
            </div>
          )}
        </DroppableArea>
      </motion.div>
    ),
    [
      date,
      day,
      currentMonth,
      cellEvents,
      showMobileMore,
      showMoreCount,
      rowCount,
      renderEventAtPosition,
      renderDayCreate,
      showDayCreate,
      isMobile,
    ],
  );

  if (isMobile && currentMonth) {
    return (
      <EventListDialog date={date} tasks={cellEvents}>
        {cellContent}
      </EventListDialog>
    );
  }

  return cellContent;
}
