import { RelativeTimeWithTooltip } from "@/components/relative-time-with-tooltip";
import { useDescribeActivity } from "@/features/task/activity/task-activity/useDescribeActivity";
import type { TaskActivity } from "@/features/task/activity/types";

export function ActivityEventRow({
  entry,
}: {
  entry: Exclude<TaskActivity, { Kind: "comment" }>;
}) {
  const describe = useDescribeActivity();
  const { icon, text } = describe(entry);

  return (
    <li className="flex items-start gap-3 py-1.5">
      <span className="flex size-5 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="flex-1 min-w-0 text-sm text-muted-foreground break-words">
        {text}
      </span>
      <RelativeTimeWithTooltip
        date={entry.TimeCreated}
        className="shrink-0 text-xs whitespace-nowrap"
      />
    </li>
  );
}
