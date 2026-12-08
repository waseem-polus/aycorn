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
 *  as a tooltip. */
export default function TaskTypeIcon({
  type,
  className,
}: {
  type: TaskType;
  className?: string;
}) {
  if (!type?.ID) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          aria-label={type.Name}
          className={cn("shrink-0 inline-flex", className)}
        >
          <DynamicIcon
            name={type.Icon as IconName}
            className={cn("size-4", stageStrokeClass(type.Color))}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>{type.Name}</TooltipContent>
    </Tooltip>
  );
}
