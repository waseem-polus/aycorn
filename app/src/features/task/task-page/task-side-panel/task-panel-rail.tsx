import { LinkIcon, SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  taskPanelHotkey,
  type TaskPanelTab,
} from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { Kbd } from "@/components/ui/kbd";

/** The collapsed side panel: one button per tab, each opening the panel on it. */
export function TaskPanelRail({
  linkCount,
  onShow,
}: {
  linkCount: number;
  onShow: (tab: TaskPanelTab) => void;
}) {
  const format = useFormatForDisplay();

  return (
    <div className="flex flex-col items-center gap-1 py-3">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground"
            aria-label="Show details"
            onClick={() => onShow("details")}
          >
            <SlidersHorizontalIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          Details <Kbd>{format(taskPanelHotkey)}</Kbd>
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            className="text-muted-foreground flex-col gap-0.5 h-auto py-1.5 px-2"
            aria-label="Show links"
            onClick={() => onShow("links")}
          >
            <LinkIcon />
            <span className="text-[0.65rem] tabular-nums">{linkCount}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">Links</TooltipContent>
      </Tooltip>
    </div>
  );
}
