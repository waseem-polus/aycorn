import { useContext, useState } from "react";
import { useFormatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { useMatch } from "@tanstack/react-router";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DrawerNested } from "@/components/ui/drawer";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TaskContext } from "@/contexts/task/TaskContext";
import { TaskRelationshipsDrawer } from "@/features/task/relationships/task-relationships-drawer";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import {
  EnclosingTaskDrawerContext,
  useEnclosingTaskDrawer,
} from "@/features/task/task-drawer/enclosing-task-drawer-context";
import { taskPanelTabHotkeys } from "@/features/task/task-page/hooks/useTaskSidePanel";
import { RailCountBadge } from "@/features/task/task-page/task-side-panel/task-panel-rail/rail-count-badge";
import { useIsMobile } from "@/hooks/useMobile";

const linksHotkey = taskPanelTabHotkeys.links;

/**
 * The task drawer's linked tasks button, badged with the task's link count. It
 * opens the same Linked Tasks drawer as the properties' Links row, on the task
 * page's Links tab shortcut.
 */
export function TaskLinksHeaderButton({ className }: { className?: string }) {
  const { state: task } = useContext(TaskContext);
  const { data } = useTaskRelationshipsQuery(task.ID);
  const linkCount = data?.length ?? 0;
  const isMobile = useIsMobile();
  const format = useFormatForDisplay();
  const [open, setOpen] = useState(false);

  // Over the task page (a linked task's drawer), the page's own Links tab
  // holds the shortcut.
  const overTaskPage =
    useMatch({ from: "/task/$taskId", shouldThrow: false }) !== undefined;
  const hasHotkey = !overTaskPage;
  // Nothing to link until a new task has been created.
  const enabled = task.ID !== 0;

  useHotkey(linksHotkey, () => setOpen((current) => !current), {
    enabled: hasHotkey && enabled,
    // Alt+Shift combos ignore inputs by default; this must work from the body.
    ignoreInputs: false,
  });

  // The links drawer stacks on the task drawer, so "close the drawer I'm in"
  // from inside it must close both.
  const parentDrawer = useEnclosingTaskDrawer();
  const enclosingDrawer = {
    close: () => {
      setOpen(false);
      parentDrawer?.close();
    },
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Show linked tasks: ${linkCount} links`}
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={!enabled}
            className={className}
            onClick={() => setOpen(true)}
          >
            <RailCountBadge count={linkCount}>
              <LinkIcon className="size-3.5" />
            </RailCountBadge>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Linked tasks {hasHotkey && <Kbd>{format(linksHotkey)}</Kbd>}
        </TooltipContent>
      </Tooltip>
      <DrawerNested
        direction={isMobile ? "bottom" : "right"}
        handleOnly={!isMobile}
        open={open}
        onOpenChange={setOpen}
      >
        <EnclosingTaskDrawerContext.Provider value={enclosingDrawer}>
          <TaskRelationshipsDrawer />
        </EnclosingTaskDrawerContext.Provider>
      </DrawerNested>
    </>
  );
}
