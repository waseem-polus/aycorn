import { useContext, useState } from "react";
import { useFormatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { useMatch } from "@tanstack/react-router";
import { MessageSquareIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DrawerNested,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";
import { TaskActivityPanel } from "@/features/task/activity/task-activity-panel";
import { taskPanelTabHotkeys } from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useTaskPanelSummary } from "@/features/task/task-page/hooks/useTaskPanelSummary";
import { RailCountBadge } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-count-badge";
import { useIsMobile } from "@/hooks/useMobile";

const activityHotkey = taskPanelTabHotkeys.activity;

/**
 * The task drawer's activity button and the drawer it opens over it, showing
 * what the task page's Activity tab shows, on the same shortcut.
 */
export function TaskActivityDrawer({ className }: { className?: string }) {
  const { state: task } = useContext(TaskContext);
  const { commentCount } = useTaskPanelSummary(task.ID);
  const isMobile = useIsMobile();
  const format = useFormatForDisplay();
  const [open, setOpen] = useState(false);
  // Closing unmounts the comment box, so a half-written comment is kept here.
  const [draft, setDraft] = useState("");

  // Over the task page (a linked task's drawer), the page's own Activity tab
  // holds the shortcut.
  const overTaskPage =
    useMatch({ from: "/task/$taskId", shouldThrow: false }) !== undefined;
  const hasHotkey = !overTaskPage;
  // Nothing to show until a new task has been created.
  const enabled = task.ID !== 0;

  useHotkey(activityHotkey, () => setOpen((current) => !current), {
    enabled: hasHotkey && enabled,
    // Alt+Shift combos ignore inputs by default; this must work from the body.
    ignoreInputs: false,
  });

  useRegisterCommands(
    [
      {
        id: "task.activity.show",
        title: "Show task activity",
        group: "Task",
        icon: MessageSquareIcon,
        keywords: ["activity", "comments", "history", "timeline"],
        hotkey: hasHotkey ? activityHotkey : undefined,
        run: () => setOpen(true),
      },
    ],
    { enabled },
  );

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Show activity: ${commentCount} comments`}
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={!enabled}
            className={className}
            onClick={() => setOpen(true)}
          >
            <RailCountBadge count={commentCount}>
              <MessageSquareIcon className="size-3.5" />
            </RailCountBadge>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Activity {hasHotkey && <Kbd>{format(activityHotkey)}</Kbd>}
        </TooltipContent>
      </Tooltip>
      <DrawerNested
        direction={isMobile ? "bottom" : "right"}
        handleOnly={!isMobile}
        open={open}
        onOpenChange={setOpen}
      >
        <DrawerContent className="sm:min-w-xl data-[vaul-drawer-direction=bottom]:h-[80vh]">
          <DrawerHeader className="shrink-0 px-5 pt-4 pb-2">
            <DrawerTitle className="flex items-center gap-2">
              <MessageSquareIcon className="size-4 stroke-muted-foreground" />
              Activity
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              The task's comments and change history
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col" data-vaul-no-drag>
            <TaskActivityPanel
              taskId={task.ID}
              initialDraft={draft}
              onDraftChange={setDraft}
            />
          </div>
        </DrawerContent>
      </DrawerNested>
    </>
  );
}
