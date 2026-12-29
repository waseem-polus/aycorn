import { CheckIcon } from "lucide-react";
import type {
  PlanSegment,
  PlanSpot,
  PlanTimeline,
} from "@/features/task/date-plan/date-plan-timeline";
import { PlanTip } from "@/features/task/date-plan/task-date-plan-card/plan-tip";
import { cn } from "@/lib/utils";

const FILLS: Record<PlanSegment["kind"], string> = {
  wait: "stripes-waiting",
  worked: "bg-primary text-primary-foreground",
  planned: "bg-primary/40",
  spare: "stripes-spare",
  over: "bg-overrun text-overrun-foreground",
};

/**
 * A timeline from the plan's start to its end: a date over each end and over
 * the join, the segments between them, and a marker for today or completion.
 */
export function DatePlanBar({
  timeline: { segments, split, marker, stamps },
}: {
  timeline: PlanTimeline;
}) {
  // Neither side of the join gets too narrow to hold its day count.
  const join = `clamp(64px, ${split}%, calc(100% - 64px))`;
  const markerHalf = marker.done ? "10px" : "9px";
  const markerLeft: Record<PlanSpot, string> = {
    start: markerHalf,
    join,
    end: `calc(100% - ${markerHalf})`,
  };

  return (
    <div
      role="group"
      aria-label="Plan timeline"
      className="flex flex-col gap-2"
    >
      <div className="relative h-4">
        {stamps.map((stamp) => (
          <PlanTip
            key={stamp.at}
            tip={stamp.tip}
            aria-label={`${stamp.tip}: ${stamp.date}`}
            className={cn(
              "absolute top-0 rounded-sm text-xs/4 font-medium whitespace-nowrap tabular-nums",
              stamp.at === "start" && "left-0",
              stamp.at === "join" && "-translate-x-1/2",
              stamp.at === "end" && "right-0",
              stamp.late && "text-destructive",
            )}
            style={
              stamp.at === "join"
                ? // Clear of the dates at either end.
                  { left: `clamp(112px, ${join}, calc(100% - 112px))` }
                : undefined
            }
          >
            {stamp.date}
          </PlanTip>
        ))}
      </div>

      <div className="relative h-[18px]">
        {segments.map((segment, index) => (
          <PlanTip
            key={segment.kind}
            tip={segment.tip}
            aria-label={segment.tip}
            className={cn(
              "@container absolute inset-y-0 flex items-center justify-center rounded-sm text-[10.5px] font-semibold whitespace-nowrap tabular-nums max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-3",
              FILLS[segment.kind],
              // Centre the count in what the marker leaves uncovered.
              index === 0 && marker.at === "start" && "pl-4.5",
              index === segments.length - 1 && marker.at === "end" && "pr-4.5",
            )}
            style={
              segments.length === 1
                ? { left: 0, right: 0 }
                : index === 0
                  ? { left: 0, width: `calc(${join} - 1.5px)` }
                  : { left: `calc(${join} + 1.5px)`, right: 0 }
            }
          >
            <span
              className={cn(
                "rounded-sm px-1 leading-3.5",
                (segment.kind === "wait" || segment.kind === "spare") &&
                  "bg-background/70",
              )}
            >
              {segment.label}
              {segment.suffix && (
                <span className="hidden @min-[100px]:inline">
                  {segment.suffix}
                </span>
              )}
            </span>
          </PlanTip>
        ))}

        <PlanTip
          tip={marker.tip}
          aria-label={marker.tip}
          className={cn(
            "absolute top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground text-background shadow-[0_0_0_1px_var(--foreground)] max-md:after:absolute max-md:after:-inset-3",
            marker.done
              ? "flex size-5 items-center justify-center border-2 border-background"
              : "size-[18px] border-[6px] border-background",
          )}
          style={{ left: markerLeft[marker.at] }}
        >
          {marker.done && <CheckIcon className="size-2.5" strokeWidth={4} />}
        </PlanTip>
      </div>
    </div>
  );
}
