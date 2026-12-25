import { useContext, type ReactNode } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import {
  MessageSquareIcon,
  LinkIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  taskPanelTabHotkeys,
  type TaskPanelTab,
} from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { Kbd } from "@/components/ui/kbd";
import { TaskContext } from "@/contexts/task/TaskContext";
import { cn } from "@/lib/utils";
import { RailCountBadge } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-count-badge";
import { useTaskPanelSummary } from "@/features/task/task-page/hooks/useTaskPanelSummary";
import { RailBlockerCount } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-blocker-count";
import { RailModifiedTime } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-modified-time";
import { RailSubtaskProgress } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-subtask-progress";
import { RailLinksCard } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-links-card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

/**
 * The side panel's icon rail, always visible on desktop: one vertical tab per
 * panel tab, each a toggle like an activity bar. Clicking a tab opens the
 * panel on it or switches to it; clicking the current tab closes the panel.
 * While the panel is open, the current tab's group is highlighted with an
 * edge indicator. The Links tab also summarizes blockers (a red pill per
 * unresolved one) and subtask progress (a vertical bar), all one click
 * target with one hover card. These stand in for the drawer's header
 * signals, which the task page has no header for; for the same reason the
 * rail's foot shows when the task was last modified.
 * Must render inside `Tabs`.
 */
export function TaskPanelRail({
  open,
  tab,
  linkCount,
  onShow,
  onToggle,
}: {
  open: boolean;
  tab: TaskPanelTab;
  linkCount: number;
  onShow: (tab: TaskPanelTab) => void;
  onToggle: (tab: TaskPanelTab) => void;
}) {
  const { state: task } = useContext(TaskContext);
  const { blockers, subtasks, commentCount } = useTaskPanelSummary(task.ID);
  const hasBlockers = !!blockers?.type && blockers.total > 0;
  const hasSubtasks = !!subtasks?.type && subtasks.total > 0;
  // The rail flags blockers only while one is unresolved; the hover card
  // still shows their progress once all are resolved.
  const showBlockers = hasBlockers && blockers.done < blockers.total;

  const linksLabel = [
    `Links: ${linkCount}`,
    hasBlockers &&
      `${blockers.total - blockers.done} unresolved blockers of ${blockers.total}`,
    hasSubtasks && `subtasks ${subtasks.done} of ${subtasks.total} done`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex h-full flex-col items-center px-1.5 py-3">
      <TabsList className="flex-col items-center h-auto w-auto gap-1.5 bg-transparent p-0">
        <RailGroup active={open && tab === "details"}>
          <RailTab value="details" label="Details" onToggle={onToggle}>
            <SlidersHorizontalIcon />
          </RailTab>
        </RailGroup>
        <RailGroup active={open && tab === "activity"}>
          <RailTab
            value="activity"
            label="Activity"
            ariaLabel={`Activity: ${commentCount} comments`}
            onToggle={onToggle}
          >
            <RailCountBadge count={commentCount}>
              <MessageSquareIcon />
            </RailCountBadge>
          </RailTab>
        </RailGroup>
        <RailGroup active={open && tab === "links"}>
          <RailTab
            value="links"
            label="Links"
            ariaLabel={linksLabel}
            onToggle={onToggle}
            // With progress to summarize, one hover card covers the whole
            // tab instead of a plain tooltip.
            hoverCard={
              (hasBlockers || hasSubtasks) &&
              ((heading) => (
                <RailLinksCard
                  heading={heading}
                  blockers={blockers}
                  subtasks={subtasks}
                  onOpen={() => onShow("links")}
                />
              ))
            }
            className="h-auto gap-0"
          >
            {/* The icon keeps the same square as the other tabs; progress
                stacks below it. */}
            <span className="flex size-10 shrink-0 items-center justify-center">
              <RailCountBadge count={linkCount}>
                <LinkIcon />
              </RailCountBadge>
            </span>
            {(showBlockers || hasSubtasks) && (
              <span className="flex flex-col items-center gap-1.5 pb-2">
                <span aria-hidden className="w-5 border-t border-border" />
                {showBlockers && <RailBlockerCount progress={blockers} />}
                {hasSubtasks && <RailSubtaskProgress progress={subtasks} />}
              </span>
            )}
          </RailTab>
        </RailGroup>
      </TabsList>
      {/* The page has no header for it, so the time sits at the rail's foot. */}
      <div className="mt-auto pt-3">
        <RailModifiedTime date={task.TimeModified} />
      </div>
    </div>
  );
}

/**
 * One tab's slot in the rail. Active, it fills with the accent color and
 * shows an indicator bar on the rail's inner edge.
 */
function RailGroup({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-active={active || undefined}
      className={cn(
        "relative flex flex-col items-center rounded-md transition-colors",
        active &&
          "bg-accent text-foreground before:absolute before:-left-1.5 before:inset-y-1.5 before:w-0.5 before:rounded-full before:bg-primary",
      )}
    >
      {children}
    </div>
  );
}

/**
 * A vertical icon tab that toggles the panel on its tab. Its active highlight
 * comes from the surrounding `RailGroup`, so the trigger itself stays flat.
 * Hovering shows its label and shortcut, or `hoverCard` when given.
 */
function RailTab({
  value,
  label,
  ariaLabel = label,
  onToggle,
  hoverCard,
  className,
  children,
}: {
  value: TaskPanelTab;
  label: string;
  ariaLabel?: string;
  onToggle: (tab: TaskPanelTab) => void;
  /** Richer hover content, given the label-and-shortcut heading. */
  hoverCard?: ((heading: ReactNode) => ReactNode) | false;
  className?: string;
  children: ReactNode;
}) {
  const format = useFormatForDisplay();

  // Radix selects a tab on mouse down and on Enter/Space, before any click,
  // so a click could no longer tell "switch" from "close". Handle both here
  // and prevent the default, which makes Radix skip its own selection.
  const handleMouseDown = (event: MouseEvent) => {
    if (event.button !== 0 || event.ctrlKey) return;
    event.preventDefault();
    onToggle(value);
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onToggle(value);
  };

  const heading = (
    <>
      {label} <Kbd>{format(taskPanelTabHotkeys[value])}</Kbd>
    </>
  );

  const trigger = (
    <TabsTrigger
      value={value}
      aria-label={ariaLabel}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex-col flex-none gap-0.5 size-10 p-0 text-muted-foreground hover:bg-foreground/5 hover:text-foreground dark:text-muted-foreground",
        // The group draws the active state; cancel the default pill.
        "data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent dark:data-[state=active]:border-transparent",
        "in-data-active:text-foreground dark:in-data-active:text-foreground",
        className,
      )}
    >
      {children}
    </TabsTrigger>
  );

  if (hoverCard) {
    return (
      <HoverCard openDelay={150} closeDelay={100}>
        <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
        <HoverCardContent side="left" align="start" className="w-64 p-2">
          {hoverCard(heading)}
        </HoverCardContent>
      </HoverCard>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent side="left">{heading}</TooltipContent>
    </Tooltip>
  );
}
