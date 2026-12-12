import type { TaskType } from "@/types/types";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { cn } from "@/lib/utils";

/** Compact task-type indicator: just the colored icon, with the type's name
 *  as a tooltip. Pass `tooltip={false}` when a surrounding hint names it. */
export default function TaskTypeIcon({
  type,
  tooltip = true,
  className,
}: {
  type: TaskType;
  tooltip?: boolean;
  className?: string;
}) {
  if (!type?.ID) return null;

  const icon = (
    <span
      aria-label={type.Name}
      className={cn("shrink-0 inline-flex", className)}
    >
      <DynamicIcon
        name={type.Icon as IconName}
        className={cn("size-4", stageStrokeClass(type.Color))}
      />
    </span>
  );

  if (!tooltip) return icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{icon}</TooltipTrigger>
      <TooltipContent>{type.Name}</TooltipContent>
    </Tooltip>
  );
}
