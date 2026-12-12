import { useContext, useState, type RefObject } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Tabs } from "@/components/ui/tabs";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import type { NewLinkRequest } from "@/features/task/relationships/task-relationships-panel";
import type { TaskPanelTab } from "@/features/task/task-page/hooks/useTaskSidePanel";
import { TaskPanelRail } from "@/features/task/task-page/task-side-panel/task-panel-rail";
import {
  TaskPanelTabsContent,
  TaskPanelTabsList,
} from "@/features/task/task-page/task-side-panel/task-panel-tabs";
import type { Task } from "@/types/types";

/**
 * The task page's right-hand panel (Details and Links tabs). It sits beside
 * the body rather than over it, so both stay editable at once. On desktop the
 * tabs are a vertical icon rail that stays visible when the panel collapses;
 * on mobile it is a bottom sheet with horizontal tabs.
 */
export function TaskSidePanel({
  open,
  onOpenChange,
  tab,
  onTabChange,
  onShow,
  onToggle,
  contentRef,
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
  /** The rail's tab click: open on it, switch to it, or close if current. */
  onToggle: (tab: TaskPanelTab) => void;
  /** The element holding the tab bodies, for moving focus into them. */
  contentRef: RefObject<HTMLDivElement | null>;
  onChange: (task: Task) => void;
  propertiesRef: RefObject<HTMLElement | null>;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  /** Set to a new object to open the links list on the picker for that link. */
  linkRequest: NewLinkRequest | null;
}) {
  const isMobile = useIsMobile();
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

  const content = (
    <TaskPanelTabsContent
      onOpenLinks={() => onTabChange("links")}
      onChange={onChange}
      propertiesRef={propertiesRef}
      composerRef={composerRef}
      taskId={task.ID}
      linkRequest={handledRequest}
      linkRequestKey={requestCount}
    />
  );

  const changeTab = (value: string) => onTabChange(value as TaskPanelTab);

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent ref={contentRef} className="h-[85dvh] max-h-dvh">
          <DrawerTitle className="sr-only">Task details</DrawerTitle>
          <DrawerDescription className="sr-only">
            Task properties, activity and linked tasks
          </DrawerDescription>
          <Tabs
            value={tab}
            onValueChange={changeTab}
            className="flex-1 min-h-0 gap-0"
            data-vaul-no-drag
          >
            <div className="px-5 pt-4 pb-3 shrink-0">
              <TaskPanelTabsList linkCount={linkCount} />
            </div>
            {content}
          </Tabs>
        </DrawerContent>
      </Drawer>
    );
  }

  // The icon rail is always shown; the tab content beside it animates its
  // width like the app sidebar, staying mounted (fixed width, clipped) so it
  // slides in from the rail and keeps its state while collapsed.
  return (
    <Tabs
      asChild
      orientation="vertical"
      // Arrow keys only move focus; Enter/Space toggles (see TaskPanelRail).
      activationMode="manual"
      value={tab}
      onValueChange={changeTab}
      className="flex-row gap-0"
    >
      <aside className="shrink-0 min-h-0 border-l bg-background">
        <div
          ref={contentRef}
          inert={!open}
          className={cn(
            "relative min-h-0 overflow-hidden transition-[width,opacity] duration-200 ease-linear",
            open ? "w-96 lg:w-md xl:w-lg opacity-100" : "w-0 opacity-0",
          )}
        >
          <div className="absolute inset-y-0 right-0 flex flex-col pt-3 w-96 lg:w-md xl:w-lg">
            {content}
          </div>
        </div>
        <div className={cn("w-14 shrink-0", open && "border-l")}>
          <TaskPanelRail
            open={open}
            tab={tab}
            linkCount={linkCount}
            onShow={onShow}
            onToggle={onToggle}
          />
        </div>
      </aside>
    </Tabs>
  );
}
