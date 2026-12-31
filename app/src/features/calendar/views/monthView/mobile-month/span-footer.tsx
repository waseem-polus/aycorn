import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { pluralize } from "@/utils/pluralize";

type Props = {
  /** Days the task started before the one shown; 0 when it starts there. */
  before: number;
  /** Days it runs past the one shown; 0 when it ends there. */
  after: number;
};

/** A multi-day task's footer: how far it reaches each way from the selected day. */
export function SpanFooter({ before, after }: Props) {
  return (
    <div className="flex items-center px-3 pb-3 text-[0.625rem] font-medium text-muted-foreground">
      {before > 0 && (
        <span className="mr-auto flex items-center gap-1">
          <ChevronLeftIcon className="size-3" />
          {pluralize(before, "day")} in
        </span>
      )}
      {after > 0 && (
        <span className="ml-auto flex items-center gap-1">
          {pluralize(after, "day")} left
          <ChevronRightIcon className="size-3" />
        </span>
      )}
    </div>
  );
}
