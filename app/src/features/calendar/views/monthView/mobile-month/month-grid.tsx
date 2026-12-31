import { useRef } from "react";
import { addDays, format, isSameDay, isToday } from "date-fns";
import { useHotkeys } from "@tanstack/react-hotkeys";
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

type Props = {
  /** The days on show: the whole month grid, or just the selected week. */
  cells: ICalendarCell[];
  tasks: Task[];
  selected: Date;
  onSelect: (date: Date) => void;
};

/** A phone's month grid. Arrow keys move the selected day. */
export function MonthGrid({ cells, tasks, selected, onSelect }: Props) {
  const { dateField } = useCalendarHost();
  const gridRef = useRef<HTMLDivElement>(null);

  const moveBy = (days: number) => {
    const next = addDays(selected, days);
    onSelect(next);
    // Once the new day has rendered: it may be in another month.
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector<HTMLElement>(
          `[data-month-day="${format(next, "yyyy-MM-dd")}"]`,
        )
        ?.focus(),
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
    <div className="px-2">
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
      <div ref={gridRef} className="grid grid-cols-7 gap-0.5">
        {cells.map(({ date, currentMonth }) => {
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
    </div>
  );
}
