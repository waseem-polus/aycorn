import { format } from "date-fns";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

/** Past this many tasks a day shows two icons and a "+n" for the rest. */
const MAX_ICONS = 3;

type Props = {
  date: Date;
  tasks: Task[];
  /** False for the days either side of the shown month. */
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  /** Something unfinished was due this day. */
  overdue: boolean;
  onSelect: () => void;
};

/** A phone's day cell: the date over one type icon per task. */
export function MonthDay({
  date,
  tasks,
  inMonth,
  isToday,
  isSelected,
  overdue,
  onSelect,
}: Props) {
  const shown = tasks.length > MAX_ICONS ? MAX_ICONS - 1 : tasks.length;
  const count = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  return (
    <button
      type="button"
      data-month-day={format(date, "yyyy-MM-dd")}
      aria-label={`${format(date, "EEEE, MMMM d")}, ${count}${overdue ? ", overdue" : ""}`}
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
      tabIndex={isSelected ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "flex h-13 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        isSelected && "border-foreground/40 bg-accent",
        !inMonth && "text-muted-foreground/70",
      )}
    >
      <span className="flex h-6 items-center gap-0.5">
        {date.getDate() === 1 && (
          <span className="text-[0.625rem] font-semibold opacity-75">
            {format(date, "MMM")}
          </span>
        )}
        <span
          className={cn(
            "flex h-6 items-center justify-center rounded-full text-[0.8125rem] font-medium",
            // The month label sits close against its number.
            (date.getDate() !== 1 || isToday) && "w-6",
            overdue && "font-semibold text-destructive",
            isToday && "bg-primary font-bold text-primary-foreground",
          )}
        >
          {date.getDate()}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "flex h-3.5 items-center gap-px",
          !inMonth && "opacity-50 grayscale",
        )}
      >
        {tasks.slice(0, shown).map((task) =>
          task.Type?.ID ? (
            <TaskTypeIcon
              key={task.ID}
              type={task.Type}
              tooltip={false}
              className="[&_svg]:size-[11px]"
            />
          ) : (
            <span
              key={task.ID}
              className="mx-0.5 size-1.5 rounded-full bg-muted-foreground"
            />
          ),
        )}
        {tasks.length > shown && (
          <span className="pl-px text-[0.625rem] leading-none font-semibold">
            +{tasks.length - shown}
          </span>
        )}
      </span>
    </button>
  );
}
