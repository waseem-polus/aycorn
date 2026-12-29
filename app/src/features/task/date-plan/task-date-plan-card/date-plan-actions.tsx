import { addDays, nextMonday } from "date-fns";
import { Button } from "@/components/ui/button";

/** Quick ways to give an unscheduled task a date. */
export function DatePlanActions({
  today,
  onMoveTo,
}: {
  today: Date;
  onMoveTo: (day: Date) => void;
}) {
  const actions = [
    { label: "Today", day: today },
    { label: "Tomorrow", day: addDays(today, 1) },
    { label: "Next Monday", day: nextMonday(today) },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ label, day }) => (
        <Button
          key={label}
          variant="outline"
          size="sm"
          className="max-md:min-h-11"
          onClick={() => onMoveTo(day)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
