import type { ReactNode } from "react";
import {
  addMonths,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCalendar } from "@/features/calendar/contexts/calendar-context";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { getCalendarCells } from "@/features/calendar/helpers";
import { DayList } from "@/features/calendar/views/monthView/mobile-month/day-list";
import { MonthGrid } from "@/features/calendar/views/monthView/mobile-month/month-grid";
import { MonthHeader } from "@/features/calendar/views/monthView/mobile-month/month-header";
import { tasksOnDay } from "@/features/calendar/views/monthView/mobile-month/task-days";
import { useHistoryEntryState } from "@/features/navigation/useHistoryEntryState";
import { useRestoredScroll } from "@/features/navigation/useRestoredScroll";
import type { Task } from "@/types/types";

type Props<T> = {
  /** Already sorted: the order of each day's icons and list. */
  tasks: T[];
  renderRow: (task: T, footer: ReactNode) => ReactNode;
};

/**
 * The month view on a phone: a grid of type icons over the selected day's
 * tasks. The grid folds to the selected week to give the list more room.
 */
export function MobileMonth<T extends Task>({
  tasks,
  renderRow,
}: Props<T>) {
  const { selectedDate, setSelectedDate } = useCalendar();
  const { dateField } = useCalendarHost();
  const scrollRef = useRestoredScroll("month");
  const [picked, setPicked] = useHistoryEntryState<Date | null>(
    "calendarDay",
    () => null,
  );
  const [open, setOpen] = useHistoryEntryState("monthOpen", () => true);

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

  return (
    <div
      ref={scrollRef}
      className="-mx-3 h-full min-h-0 flex-1 overflow-y-auto pt-1 sm:-mx-6"
    >
      <MonthHeader
        month={selectedDate}
        onPrevious={() => showMonth(subMonths(selectedDate, 1))}
        onToday={() => showMonth(today)}
        onNext={() => showMonth(addMonths(selectedDate, 1))}
      />
      <MonthGrid
        cells={open ? cells : cells.slice(week * 7, week * 7 + 7)}
        tasks={tasks}
        selected={selected}
        onSelect={select}
      />
      <Button
        variant="ghost"
        className="h-11 w-full text-xs text-muted-foreground"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <ChevronUpIcon /> : <ChevronDownIcon />}
        {open ? "Show week" : "Show month"}
      </Button>
      <DayList
        day={selected}
        tasks={tasksOnDay(tasks, selected, dateField)}
        renderRow={renderRow}
      />
    </div>
  );
}
