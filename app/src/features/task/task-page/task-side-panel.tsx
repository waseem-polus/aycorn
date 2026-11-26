import { useContext, useState, type RefObject } from "react";
import { PanelRightCloseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import type { NewLinkRequest } from "@/features/task/relationships/task-relationships-panel";
import {
  taskPanelHotkey,
  type TaskPanelTab,
} from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { Kbd } from "@/components/ui/kbd";
import { TaskPanelRail } from "@/features/task/task-page/task-side-panel/task-panel-rail";
import { TaskPanelTabs } from "@/features/task/task-page/task-side-panel/task-panel-tabs";
import type { Task } from "@/types/types";

/**
 * The task page's right-hand panel (Details and Links tabs). It sits beside
 * the body rather than over it, so both stay editable at once. Collapses to a
 * rail on desktop; a bottom sheet on mobile.
 */
export function TaskSidePanel({
  open,
  onOpenChange,
  tab,
  onTabChange,
  onShow,
  onChange,
  propertiesRef,
  composerRef,
  linkRequest,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tab: TaskPanelTab;
  onTabChange: (tab: TaskPanelTab) => void;
  onShow: (tab: TaskPanelTab) => void;
  onChange: (task: Task) => void;
  propertiesRef: RefObject<HTMLElement | null>;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  /** Set to a new object to open the links list on the picker for that link. */
  linkRequest: NewLinkRequest | null;
}) {
  const isMobile = useIsMobile();
  const format = useFormatForDisplay();
  const { state: task } = useContext(TaskContext);
  const { data } = useTaskRelationshipsQuery(task.ID);
  const linkCount = data?.length ?? 0;

  // Tracked here, not in the links list, because the list unmounts while the
  // mobile sheet is closed and would replay a stale request when it remounts.
  const [handledRequest, setHandledRequest] = useState<NewLinkRequest | null>(
    null,
  );
  const [requestCount, setRequestCount] = useState(0);
  if (linkRequest && linkRequest !== handledRequest) {
    setHandledRequest(linkRequest);
    setRequestCount((count) => count + 1);
  }

  const tabs = (actions?: React.ReactNode) => (
    <TaskPanelTabs
      tab={tab}
      onTabChange={onTabChange}
      onChange={onChange}
      propertiesRef={propertiesRef}
      composerRef={composerRef}
      taskId={task.ID}
      linkCount={linkCount}
      linkRequest={handledRequest}
      linkRequestKey={requestCount}
      actions={actions}
    />
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-[85dvh] max-h-dvh">
          <DrawerTitle className="sr-only">Task details</DrawerTitle>
          <DrawerDescription className="sr-only">
            Task properties, activity and linked tasks
          </DrawerDescription>
          <div className="flex flex-col flex-1 min-h-0" data-vaul-no-drag>
            {tabs()}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  // Both layers stay mounted so the panel can animate like the app sidebar:
  // the width transitions while the tabs (fixed width, clipped by the aside)
  // slide in from the edge and the rail cross-fades out.
  return (
    <aside
      className={cn(
        "relative shrink-0 min-h-0 overflow-hidden border-l bg-background transition-[width] duration-200 ease-linear",
        open ? "w-96 lg:w-md xl:w-lg" : "w-14",
      )}
    >
      <div
        inert={!open}
        className={cn(
          "absolute inset-y-0 left-0 flex flex-col w-96 lg:w-md xl:w-lg transition-opacity duration-200 ease-linear",
          open ? "opacity-100" : "opacity-0",
        )}
      >
        {tabs(
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground shrink-0"
                aria-label="Collapse panel"
                onClick={() => onOpenChange(false)}
              >
                <PanelRightCloseIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              Collapse panel <Kbd>{format(taskPanelHotkey)}</Kbd>
            </TooltipContent>
          </Tooltip>,
        )}
      </div>
      <div
        inert={open}
        className={cn(
          "absolute inset-y-0 left-0 w-14 transition-opacity duration-200 ease-linear",
          open ? "opacity-0 pointer-events-none" : "opacity-100",
        )}
      >
        <TaskPanelRail linkCount={linkCount} onShow={onShow} />
      </div>
    </aside>
  );
}
