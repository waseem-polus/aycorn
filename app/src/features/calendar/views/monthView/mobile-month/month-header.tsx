import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  month: Date;
  /** What the arrows step by: a week while folded. */
  unit: "month" | "week";
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
};

/** The shown month and the arrows that step through it, at touch sizes. */
export function MonthHeader({
  month,
  unit,
  onPrevious,
  onToday,
  onNext,
}: Props) {
  return (
    <div className="flex items-center pt-1 pr-2 pl-4">
      <h2 className="flex-1 text-lg font-semibold">
        {format(month, "MMMM yyyy")}
      </h2>
      <Button
        variant="ghost"
        size="icon"
        className="size-12"
        aria-label={`Previous ${unit}`}
        onClick={onPrevious}
      >
        <ChevronLeftIcon />
      </Button>
      <Button variant="ghost" className="h-12" onClick={onToday}>
        Today
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-12"
        aria-label={`Next ${unit}`}
        onClick={onNext}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  );
}
