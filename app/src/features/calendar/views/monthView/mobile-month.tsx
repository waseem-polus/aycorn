import { useRef, type ReactNode } from "react";
import {
  addMonths,
  addWeeks,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
} from "date-fns";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { getCalendarCells } from "@/features/calendar/helpers";
import { DayList } from "@/features/calendar/views/monthView/mobile-month/day-list";
import { FoldHandle } from "@/features/calendar/views/monthView/mobile-month/fold-handle";
import {
  MonthGrid,
  WEEK_PITCH,
} from "@/features/calendar/views/monthView/mobile-month/month-grid";
import { MonthHeader } from "@/features/calendar/views/monthView/mobile-month/month-header";
import { tasksOnDay } from "@/features/calendar/views/monthView/mobile-month/task-days";
import { useMonthGestures } from "@/features/calendar/views/monthView/mobile-month/use-month-gestures";
import { useHistoryEntryState } from "@/features/navigation/useHistoryEntryState";
import type { Task } from "@/types/types";

type Props<T> = {
  /** Already sorted: the order of each day's icons and list. */
  tasks: T[];
  renderRow: (task: T, footer: ReactNode) => ReactNode;
};

/**
 * The month view on a phone: a grid of type icons over the selected day's
 * tasks. The calendar stays put and only the tasks scroll. The grid folds to
 * the selected week, by its handle or by scrolling, to give them more room.
 */
export function MobileMonth<T extends Task>({ tasks, renderRow }: Props<T>) {
  const { selectedDate, setSelectedDate } = useCalendar();
  const { dateField } = useCalendarHost();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useHistoryEntryState<Date | null>(
    "calendarDay",
    () => null,
  );
  // A short screen has no room for the month and a list, so starts folded.
  const [open, setOpen] = useHistoryEntryState(
    "monthOpen",
    () => window.innerHeight >= 740,
  );

  const cells = getCalendarCells(selectedDate);
  const today = startOfDay(new Date());
  // With nothing picked (or a pick from another month): today in its own
  // month, the 1st in any other.
  const selected =
    picked && cells.some(({ date }) => isSameDay(date, picked))
      ? picked
      : isSameMonth(today, selectedDate)
        ? today
        : startOfMonth(selectedDate);

  const week = Math.floor(
    cells.findIndex(({ date }) => isSameDay(date, selected)) / 7,
  );

  /** A day either side of the month is picked without leaving the month. */
  const select = (date: Date) => {
    if (!cells.some((cell) => isSameDay(cell.date, date))) {
      setSelectedDate(date);
    }
    setPicked(date);
  };

  const showMonth = (date: Date) => {
    setSelectedDate(date);
    setPicked(null);
  };

  /** Folded, the header names the selected day's month, not a neighbour's. */
  const showDay = (date: Date) => {
    if (!isSameMonth(date, selectedDate)) setSelectedDate(date);
    setPicked(date);
  };

  const step = (direction: -1 | 1) => {
    if (open) showMonth(addMonths(selectedDate, direction));
    else showDay(addWeeks(selected, direction));
  };

  const { progress, x } = useMonthGestures({
    rootRef,
    listRef,
    open,
    setOpen,
    range: (cells.length / 7 - 1) * WEEK_PITCH,
    onSwipe: step,
  });

  return (
    <div
      ref={rootRef}
      className="-mx-3 flex h-full min-h-0 flex-1 flex-col overflow-hidden sm:-mx-6"
    >
      {/* Every drag here is ours: there is nothing to scroll. */}
      <div className="shrink-0 touch-none">
        <MonthHeader
          month={selectedDate}
          unit={open ? "month" : "week"}
          onPrevious={() => step(-1)}
          onToday={() => (open ? showMonth(today) : showDay(today))}
          onNext={() => step(1)}
        />
        <MonthGrid
          cells={cells}
          week={week}
          open={open}
          progress={progress}
          x={x}
          tasks={tasks}
          selected={selected}
          onSelect={select}
        />
        <FoldHandle open={open} onToggle={() => setOpen(!open)} />
      </div>
      <DayList
        day={selected}
        tasks={tasksOnDay(tasks, selected, dateField)}
        renderRow={renderRow}
        listRef={listRef}
      />
    </div>
  );
}
