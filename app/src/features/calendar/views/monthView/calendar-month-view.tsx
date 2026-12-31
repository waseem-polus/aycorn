import { format } from "date-fns";
import { LayoutGroup, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { staggerContainer, transition } from "@/features/calendar/animations";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { MonthResizeContext } from "@/features/calendar/views/monthView/month-resize-context";
import { ResizePill } from "@/features/calendar/views/monthView/resize-pill";
import { useMonthResize } from "@/features/calendar/views/monthView/use-month-resize";

import {
  calculateMonthEventPositions,
  getCalendarCells,
} from "@/features/calendar/helpers";

import { cn } from "@/lib/utils";
import { useSharedSelection } from "@/hooks/useSelection";
import type { ChecklistTask } from "@/types/types";
import { DayCell } from "@/features/calendar/views/monthView";
import { MonthMotionContext } from "@/features/calendar/views/monthView/month-motion-context";
import { useMonthMotion } from "@/features/calendar/views/monthView/use-month-motion";
import { MonthHighlightProvider } from "@/features/calendar/views/monthView/month-highlight-context";

interface IProps {
  singleDayEvents: ChecklistTask[];
  multiDayEvents: ChecklistTask[];
}

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarMonthView({ singleDayEvents, multiDayEvents }: IProps) {
  const { selectedDate } = useCalendar();
  const { dateField } = useCalendarHost();

  const { clearSelection } = useSharedSelection();
  const month = format(selectedDate, "yyyy-MM");

  // Changing month or leaving the view would strand a selection off screen.
  useEffect(() => () => clearSelection(), [month, clearSelection]);

  const gridRef = useRef<HTMLDivElement>(null);
  const { resizing, startResize } = useMonthResize(gridRef);
  const resizeContext = useMemo(
    () => ({ resizing, startResize }),
    [resizing, startResize],
  );

  const allEvents = [...multiDayEvents, ...singleDayEvents];

  const cells = useMemo(() => getCalendarCells(selectedDate), [selectedDate]);

  const positions = useMemo(
    () =>
      calculateMonthEventPositions(
        multiDayEvents,
        singleDayEvents,
        selectedDate,
        dateField,
      ),
    [multiDayEvents, singleDayEvents, selectedDate, dateField],
  );

  // Nothing on the grid shifts while an edge is being dragged: rows and dates
  // hold as they were, and the stretched card floats over them.
  const [held, setHeld] = useState(positions);
  if (!resizing && held !== positions) setHeld(positions);
  const eventPositions = resizing ? held : positions;
  const laidOut = resizing
    ? allEvents.map((t) => (t.ID === resizing.task.ID ? resizing.task : t))
    : allEvents;

  const gridKey = `${month}-${dateField}`;
  const monthMotion = useMonthMotion(
    allEvents,
    positions,
    dateField,
    gridKey,
    !!resizing,
  );

  return (
    <motion.div
      className="w-full h-full min-h-0 overflow-hidden box-border pb-10"
      initial="initial"
      animate="animate"
      variants={staggerContainer}
    >
      <div className="grid grid-cols-7">
        {WEEK_DAYS.map((day, index) => (
          <motion.div
            key={day}
            className="flex items-center justify-center py-2 border-b"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, ...transition }}
          >
            <span className="text-xs font-medium text-t-quaternary">{day}</span>
          </motion.div>
        ))}
      </div>

      {/* layoutScroll keeps glides true when the grid is scrolled. */}
      <motion.div
        ref={gridRef}
        layoutScroll
        className={cn(
          // Never sideways: collapsed resize pieces sit right on the edges.
          "h-full min-h-0 overflow-x-hidden overflow-y-auto",
          // No hovering other cards mid-resize; the grid itself still scrolls.
          resizing?.pointer && "cursor-ew-resize [&_*]:pointer-events-none!",
        )}
      >
        <MonthResizeContext.Provider value={resizeContext}>
          <MonthMotionContext.Provider value={monthMotion}>
            <LayoutGroup id={gridKey}>
              <MonthHighlightProvider>
                <div className="grid grid-cols-7 h-fit min-h-fit overflow-visible">
                  {cells.map((cell) => (
                    <DayCell
                      key={cell.date.toISOString()}
                      cell={cell}
                      events={laidOut}
                      eventPositions={eventPositions}
                    />
                  ))}
                </div>
              </MonthHighlightProvider>
            </LayoutGroup>
          </MonthMotionContext.Provider>
        </MonthResizeContext.Provider>
      </motion.div>
      {resizing && <ResizePill resizing={resizing} />}
    </motion.div>
  );
}
