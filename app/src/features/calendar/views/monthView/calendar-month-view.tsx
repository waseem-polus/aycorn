import { format } from "date-fns";
import { LayoutGroup, motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { staggerContainer, transition } from "@/features/calendar/animations";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";

import {
  calculateMonthEventPositions,
  getCalendarCells,
} from "@/features/calendar/helpers";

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

  const allEvents = [...multiDayEvents, ...singleDayEvents];

  const cells = useMemo(() => getCalendarCells(selectedDate), [selectedDate]);

  const eventPositions = useMemo(
    () =>
      calculateMonthEventPositions(
        multiDayEvents,
        singleDayEvents,
        selectedDate,
        dateField,
      ),
    [multiDayEvents, singleDayEvents, selectedDate, dateField],
  );

  const gridKey = `${month}-${dateField}`;
  const monthMotion = useMonthMotion(
    allEvents,
    eventPositions,
    dateField,
    gridKey,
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
      <motion.div layoutScroll className="h-full min-h-0 overflow-auto">
        <MonthMotionContext.Provider value={monthMotion}>
          <LayoutGroup id={gridKey}>
            <MonthHighlightProvider>
              <div className="grid grid-cols-7 h-fit min-h-fit overflow-visible">
                {cells.map((cell) => (
                  <DayCell
                    key={cell.date.toISOString()}
                    cell={cell}
                    events={allEvents}
                    eventPositions={eventPositions}
                  />
                ))}
              </div>
            </MonthHighlightProvider>
          </LayoutGroup>
        </MonthMotionContext.Provider>
      </motion.div>
    </motion.div>
  );
}
