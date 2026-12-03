import { useContext } from "react";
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
import { TaskContext } from "@/contexts/task/TaskContext";
import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { RailLinkProgressButton } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-link-progress-button";

/**
 * The collapsed side panel: one button per tab, each opening the panel on it,
 * plus blocker and subtask progress when the task has any.
 */
export function TaskPanelRail({
  linkCount,
  onShow,
}: {
  linkCount: number;
  onShow: (tab: TaskPanelTab) => void;
}) {
  const format = useFormatForDisplay();
  const { state: task } = useContext(TaskContext);
  const blockers = useRelationshipProgress(task.ID, "blocking");
  const subtasks = useRelationshipProgress(task.ID, "subtask");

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
      {blockers?.type && blockers.total > 0 && (
        <RailLinkProgressButton
          title="Blockers"
          doneLabel="resolved"
          type={blockers.type}
          progress={blockers}
          onOpen={() => onShow("links")}
        />
      )}
      {subtasks?.type && subtasks.total > 0 && (
        <RailLinkProgressButton
          title="Subtasks"
          doneLabel="done"
          type={subtasks.type}
          progress={subtasks}
          onOpen={() => onShow("links")}
        />
      )}
    </div>
  );
}
