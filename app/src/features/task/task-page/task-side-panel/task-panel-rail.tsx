import { useContext, type ReactNode } from "react";
import {
  LinkIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { cn } from "@/lib/utils";
import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { RailLinkProgressButton } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-link-progress-button";

/**
 * The side panel's icon rail, always visible on desktop: the expand/collapse
 * toggle, then one vertical tab per panel tab. Clicking a tab opens the panel
 * on it. While collapsed it also shows blocker and subtask progress (the
 * Details tab shows them as cards when open). Must render inside `Tabs`.
 */
export function TaskPanelRail({
  open,
  onOpenChange,
  linkCount,
  onShow,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
            aria-label={open ? "Collapse panel" : "Expand panel"}
            aria-expanded={open}
            onClick={() => onOpenChange(!open)}
          >
            {open ? <PanelRightCloseIcon /> : <PanelRightOpenIcon />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          {open ? "Collapse panel" : "Expand panel"}{" "}
          <Kbd>{format(taskPanelHotkey)}</Kbd>
        </TooltipContent>
      </Tooltip>

      <TabsList className="flex-col h-auto w-auto gap-1 bg-transparent p-0 mt-1">
        <RailTab value="details" label="Details" open={open} onShow={onShow}>
          <SlidersHorizontalIcon />
        </RailTab>
        <RailTab value="links" label="Links" open={open} onShow={onShow}>
          <LinkIcon />
          <span className="text-[0.65rem] tabular-nums">{linkCount}</span>
        </RailTab>
      </TabsList>

      {!open && blockers?.type && blockers.total > 0 && (
        <RailLinkProgressButton
          title="Blockers"
          doneLabel="resolved"
          type={blockers.type}
          progress={blockers}
          onOpen={() => onShow("links")}
        />
      )}
      {!open && subtasks?.type && subtasks.total > 0 && (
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

/**
 * A vertical icon tab. The active tab is only highlighted while the panel is
 * open; collapsed, every tab just opens the panel on itself.
 */
function RailTab({
  value,
  label,
  open,
  onShow,
  children,
}: {
  value: TaskPanelTab;
  label: string;
  open: boolean;
  onShow: (tab: TaskPanelTab) => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <TabsTrigger
          value={value}
          aria-label={label}
          // Radix only reports a change; clicking the current tab while
          // collapsed must still open the panel.
          onClick={() => onShow(value)}
          className={cn(
            "flex-col flex-none gap-0.5 min-w-9 min-h-9 h-auto px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground dark:text-muted-foreground",
            !open &&
              "data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent dark:data-[state=active]:border-transparent dark:data-[state=active]:text-muted-foreground",
            open && "data-[state=active]:bg-accent data-[state=active]:text-foreground data-[state=active]:shadow-none",
          )}
        >
          {children}
        </TabsTrigger>
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
}
