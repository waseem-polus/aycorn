import { useContext, type ReactNode } from "react";
import { HistoryIcon, LinkIcon, SlidersHorizontalIcon } from "lucide-react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { cn } from "@/lib/utils";
import type { TaskPanelTab } from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useTaskPanelSummary } from "@/features/task/task-page/hooks/useTaskPanelSummary";
import { RailCountBadge } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-count-badge";

/** The nav's height, safe area included: the sheet sits on top of it. */
export const TASK_MOBILE_NAV_HEIGHT =
  "calc(4.5rem + env(safe-area-inset-bottom))";

/**
 * The phone's version of the desktop icon rail: a bottom nav, always on
 * screen, with a button per panel tab. Like the rail, each button toggles:
 * it opens the sheet on its tab, switches to it, or closes the sheet when
 * it's already showing that tab. The sheet opens above it, so it stays
 * usable for switching. Unlike the rail it leaves out link progress (no room
 * beside the label); the sheet's progress cards show it.
 */
export function TaskMobileNav({
  open,
  raised,
  tab,
  linkCount,
  onToggle,
}: {
  open: boolean;
  /**
   * Above the sheet's overlay: while its sheet is open and until it has
   * finished sliding away, so the sheet never covers it on the way down.
   */
  raised: boolean;
  tab: TaskPanelTab;
  linkCount: number;
  onToggle: (tab: TaskPanelTab) => void;
}) {
  const { state: task } = useContext(TaskContext);
  const { blockers, subtasks, commentCount } = useTaskPanelSummary(task.ID);
  const hasBlockers = !!blockers?.type && blockers.total > 0;
  const hasSubtasks = !!subtasks?.type && subtasks.total > 0;

  const linksLabel = [
    `Links: ${linkCount}`,
    hasBlockers && `blockers ${blockers.done} of ${blockers.total} resolved`,
    hasSubtasks && `subtasks ${subtasks.done} of ${subtasks.total} done`,
  ]
    .filter(Boolean)
    .join(", ");

  const button = (
    value: TaskPanelTab,
    label: string,
    ariaLabel: string,
    icon: ReactNode,
  ) => {
    const active = open && tab === value;
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        aria-pressed={active}
        // Like the rail, act on press rather than release: a tap's click only
        // fires once the finger lifts (and may wait out a double-tap check).
        // Preventing the default also keeps focus off the button, so the open
        // sheet's focus trap doesn't fight it.
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          onToggle(value);
        }}
        // Enter and Space still arrive as a click, with no pointer behind it
        // (detail 0); a tap's own click was already handled on press.
        onClick={(e) => {
          if (e.detail === 0) onToggle(value);
        }}
        className={cn(
          "relative flex min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground outline-none transition-colors",
          "focus-visible:ring-2 focus-visible:ring-ring",
          // Mirrors the rail: an accent fill and an indicator on the edge
          // facing the sheet.
          active &&
            "bg-accent text-foreground before:absolute before:inset-x-4 before:-top-2 before:h-0.5 before:rounded-full before:bg-primary",
        )}
      >
        <span className="flex">{icon}</span>
        {label}
      </button>
    );
  };

  return (
    <nav
      aria-label="Task panels"
      data-task-mobile-nav=""
      className={cn(
        "fixed inset-x-0 bottom-0 border-t bg-background pb-[env(safe-area-inset-bottom)]",
        // While its sheet is up (or still sliding away): above the sheet and
        // its overlay, and tappable through the modal's body-wide pointer
        // lock. Otherwise under every other drawer and dialog (the ⋯ sheet,
        // confirms), like page content.
        raised ? "pointer-events-auto z-[60]" : "z-40",
      )}
    >
      {/* Details, the most used, sits in the middle within thumb reach. */}
      <div className="flex h-18 items-stretch gap-1 px-2 py-2">
        {button(
          "activity",
          "Activity",
          `Activity: ${commentCount} comments`,
          <RailCountBadge count={commentCount}>
            <HistoryIcon className="size-5" />
          </RailCountBadge>,
        )}
        {button(
          "details",
          "Details",
          "Details",
          <SlidersHorizontalIcon className="size-5" />,
        )}
        {button(
          "links",
          "Links",
          linksLabel,
          <RailCountBadge count={linkCount}>
            <LinkIcon className="size-5" />
          </RailCountBadge>,
        )}
      </div>
    </nav>
  );
}
