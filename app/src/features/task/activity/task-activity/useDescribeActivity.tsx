import type { ReactNode } from "react";
import {
  CalendarIcon,
  CirclePlusIcon,
  FolderInputIcon,
  PencilIcon,
  SignalIcon,
  SquareCheckIcon,
  UnlinkIcon,
  UserIcon,
} from "lucide-react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import { BEHAVIOR_COLOR } from "@/features/relationship-types/behavior-constants";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { useDateFormat } from "@/hooks/useDateFormatter";
import { cn } from "@/lib/utils";
import { ActivityStrong } from "@/features/task/activity/task-activity/activity-strong";
import type { TaskActivityEvent } from "@/features/task/activity/types";

type Described = { icon: ReactNode; text: ReactNode };

const iconClass = "size-4 shrink-0";
const mutedIcon = cn(iconClass, "text-muted-foreground");

const dynamicIcon = (name: string, color: string) => (
  <DynamicIcon
    name={(name || "circle") as IconName}
    className={cn(iconClass, stageStrokeClass(color))}
    fallback={() => <span className={iconClass} />}
  />
);

const taskName = (name: string | null) => name || "an untitled task";

/**
 * Icon and sentence for one change event. Entries have no actor (Aycorn has no
 * user identity), so they read impersonally: "Moved to Closed".
 */
export const useDescribeActivity = () => {
  const { toFormatted, toFormattedTime } = useDateFormat();

  const formatDate = (date: string, withTime: boolean) =>
    withTime ? `${toFormatted(date)} ${toFormattedTime(date)}` : toFormatted(date);

  return (event: Exclude<TaskActivityEvent, { Kind: "comment" }>): Described => {
    switch (event.Kind) {
      case "created":
        return {
          icon: <CirclePlusIcon className={mutedIcon} />,
          text: "Created this task",
        };
      case "stage":
        return {
          icon: dynamicIcon(event.Data.icon, event.Data.color),
          text: (
            <>
              Moved to <ActivityStrong>{event.Data.to}</ActivityStrong>
            </>
          ),
        };
      case "priority":
        return event.Data.to
          ? {
              icon: <TaskPriorityIcon variant={event.Data.to} className="shrink-0" />,
              text: (
                <>
                  Set priority to <ActivityStrong>{event.Data.to}</ActivityStrong>
                </>
              ),
            }
          : { icon: <SignalIcon className={mutedIcon} />, text: "Cleared the priority" };
      case "type":
        return {
          icon: dynamicIcon(event.Data.icon, event.Data.color),
          text: (
            <>
              Changed type to <ActivityStrong>{event.Data.to}</ActivityStrong>
            </>
          ),
        };
      case "assignee":
        return {
          icon: <UserIcon className={mutedIcon} />,
          text: event.Data.to ? (
            <>
              Assigned to <ActivityStrong>{event.Data.to}</ActivityStrong>
            </>
          ) : (
            <>
              Unassigned <ActivityStrong>{event.Data.from}</ActivityStrong>
            </>
          ),
        };
      case "renamed":
        return {
          icon: <PencilIcon className={mutedIcon} />,
          text: event.Data.to ? (
            <>
              Renamed to <ActivityStrong>{event.Data.to}</ActivityStrong>
            </>
          ) : (
            "Cleared the name"
          ),
        };
      case "dates": {
        const { start, end, hasStart, hasEnd } = event.Data;
        if (!start) {
          return { icon: <CalendarIcon className={mutedIcon} />, text: "Cleared the date" };
        }
        const range =
          end && end !== start
            ? `${formatDate(start, hasStart)} – ${formatDate(end, hasEnd)}`
            : formatDate(start, hasStart);
        return {
          icon: <CalendarIcon className={mutedIcon} />,
          text: (
            <>
              Scheduled for <ActivityStrong>{range}</ActivityStrong>
            </>
          ),
        };
      }
      case "moved":
        return {
          icon: <FolderInputIcon className={mutedIcon} />,
          text:
            event.Data.from === event.Data.to ? (
              <>
                Moved to checklist <ActivityStrong>{event.Data.checklist}</ActivityStrong>
              </>
            ) : (
              <>
                Moved to <ActivityStrong>{event.Data.to}</ActivityStrong>
              </>
            ),
        };
      case "linkAdded":
        return {
          icon: dynamicIcon(event.Data.icon, BEHAVIOR_COLOR[event.Data.behavior] ?? event.Data.color),
          text: (
            <>
              Added <ActivityStrong>{taskName(event.Data.task)}</ActivityStrong> to{" "}
              <ActivityStrong>{event.Data.label}</ActivityStrong>
            </>
          ),
        };
      case "linkRemoved":
        return {
          icon: <UnlinkIcon className={mutedIcon} />,
          text: event.Data.task === null ? (
            <>
              Removed a deleted task from <ActivityStrong>{event.Data.label}</ActivityStrong>
            </>
          ) : (
            <>
              Removed <ActivityStrong>{taskName(event.Data.task)}</ActivityStrong> from{" "}
              <ActivityStrong>{event.Data.label}</ActivityStrong>
            </>
          ),
        };
      case "subtaskClosed":
        return {
          icon: <SquareCheckIcon className={cn(iconClass, stageStrokeClass("emerald"))} />,
          text: (
            <>
              Closed subtask <ActivityStrong>{taskName(event.Data.task)}</ActivityStrong>
            </>
          ),
        };
    }
  };
};
