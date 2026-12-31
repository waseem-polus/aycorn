import { useRef } from "react";
import { addDays, format, isSameDay, isToday } from "date-fns";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import type { ICalendarCell } from "@/features/calendar/interfaces";
import { MonthDay } from "@/features/calendar/views/monthView/mobile-month/month-day";
import {
  spanAround,
  tasksOnDay,
} from "@/features/calendar/views/monthView/mobile-month/task-days";
import { isOverdue } from "@/features/task/task-row/is-overdue";
import type { Task } from "@/types/types";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
/** A day cell's height (`h-13`) and the gap under it (`gap-0.5`). */
const DAY_HEIGHT = 52;
const ROW_GAP = 2;
export const WEEK_PITCH = DAY_HEIGHT + ROW_GAP;

type Props = {
  /** The whole month grid. */
  cells: ICalendarCell[];
  /** The selected week's row, the one left showing when folded. */
  week: number;
  open: boolean;
  /** 0 shows the selected week, 1 the month. */
  progress: MotionValue<number>;
  /** Sideways offset while being swiped. */
  x: MotionValue<number>;
  tasks: Task[];
  selected: Date;
  onSelect: (date: Date) => void;
};

/** A phone's month grid. Arrow keys move the selected day. */
export function MonthGrid({
  cells,
  week,
  open,
  progress,
  x,
  tasks,
  selected,
  onSelect,
}: Props) {
  const { dateField } = useCalendarHost();
  const gridRef = useRef<HTMLDivElement>(null);

  const weeks = Array.from({ length: cells.length / 7 }, (_, row) =>
    cells.slice(row * 7, row * 7 + 7),
  );
  const fullHeight = weeks.length * WEEK_PITCH - ROW_GAP;
  const height = useTransform(
    progress,
    (p) => DAY_HEIGHT + p * (fullHeight - DAY_HEIGHT),
  );
  const y = useTransform(progress, (p) => -week * WEEK_PITCH * (1 - p));

  const moveBy = (days: number) => {
    const next = addDays(selected, days);
    onSelect(next);
    // Once the new day has rendered: it may be in another month.
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector<HTMLElement>(
          `[data-month-day="${format(next, "yyyy-MM-dd")}"]`,
        )
        // Scrolling to it would shift the folded grid.
        ?.focus({ preventScroll: true }),
    );
  };

  useHotkeys(
    [
      { hotkey: "ArrowLeft", callback: () => moveBy(-1) },
      { hotkey: "ArrowRight", callback: () => moveBy(1) },
      { hotkey: "ArrowUp", callback: () => moveBy(-7) },
      { hotkey: "ArrowDown", callback: () => moveBy(7) },
    ],
    { target: gridRef },
  );

  return (
    <div data-month-swipe="" className="overflow-hidden px-2">
      <div aria-hidden className="grid grid-cols-7">
        {WEEKDAYS.map((day, index) => (
          <span
            key={index}
            className="py-1 text-center text-xs text-muted-foreground"
          >
            {day}
          </span>
        ))}
      </div>
      <motion.div style={{ height, x }} className="overflow-hidden">
        <motion.div
          ref={gridRef}
          style={{ y }}
          className="flex flex-col gap-0.5"
        >
          {weeks.map((days, row) => (
            <div
              key={days[0].date.toISOString()}
              // Folded away: out of the tab order and hidden from readers.
              inert={!open && row !== week}
              className="grid grid-cols-7 gap-0.5"
            >
              {days.map(({ date, currentMonth }) => {
                const dayTasks = tasksOnDay(tasks, date, dateField);
                return (
                  <MonthDay
                    key={date.toISOString()}
                    date={date}
                    tasks={dayTasks}
                    inMonth={currentMonth}
                    isToday={isToday(date)}
                    isSelected={isSameDay(date, selected)}
                    overdue={
                      currentMonth &&
                      dateField === "timePlanned" &&
                      dayTasks.some(
                        (task) =>
                          isOverdue(task) &&
                          spanAround(task, date, dateField).after === 0,
                      )
                    }
                    onSelect={() => onSelect(date)}
                  />
                );
              })}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
