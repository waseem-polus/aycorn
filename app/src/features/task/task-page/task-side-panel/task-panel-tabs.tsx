import type { ReactNode, RefObject } from "react";
import { LinkIcon, SlidersHorizontalIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskPropertiesList } from "@/features/task/properties/task-properties-list";
import {
  TaskRelationshipsPanel,
  type NewLinkRequest,
} from "@/features/task/relationships/task-relationships-panel";
import { TaskActivity } from "@/features/task/activity/task-activity";
import { CommentComposer } from "@/features/task/activity/task-activity/comment-composer";
import { TaskLinkProgressCards } from "@/features/task/task-page/task-side-panel/task-link-progress-cards";
import type { TaskPanelTab } from "@/features/task/task-page/hooks/useTaskSidePanel";
import type { Task } from "@/types/types";

export function TaskPanelTabs({
  tab,
  onTabChange,
  onChange,
  propertiesRef,
  composerRef,
  taskId,
  linkCount,
  linkRequest,
  linkRequestKey,
  actions,
}: {
  tab: TaskPanelTab;
  onTabChange: (tab: TaskPanelTab) => void;
  onChange: (task: Task) => void;
  propertiesRef: RefObject<HTMLElement | null>;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  taskId: number;
  linkCount: number;
  /** The pending "Add task link" request the links list opens on. */
  linkRequest: NewLinkRequest | null;
  /** Remounts the links list per request; it reads the request on mount. */
  linkRequestKey: number;
  /** Rendered next to the tab list (e.g. the collapse button). */
  actions?: ReactNode;
}) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTabChange(value as TaskPanelTab)}
      className="flex-1 min-h-0 gap-0"
    >
      <div className="flex items-center gap-2 px-5 pt-4 pb-3 shrink-0">
        <TabsList className="flex-1">
          <TabsTrigger value="details">
            <SlidersHorizontalIcon />
            Details
          </TabsTrigger>
          <TabsTrigger value="links">
            <LinkIcon />
            Links
            <span className="text-xs text-muted-foreground tabular-nums">
              {linkCount}
            </span>
          </TabsTrigger>
        </TabsList>
        {actions}
      </div>

      {/* Both stay mounted so switching tabs keeps the links search. */}
      <TabsContent
        value="details"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col"
      >
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-5">
          <section ref={propertiesRef} className="flex flex-col gap-3">
            <TaskPropertiesList onChange={onChange} />
          </section>
          <div className="mt-5">
            <TaskLinkProgressCards onOpenLinks={() => onTabChange("links")} />
          </div>
          <div className="mt-6 pt-5 border-t">
            <TaskActivity key={taskId} taskId={taskId} />
          </div>
        </div>
        {taskId !== 0 && (
          <div className="shrink-0 px-5 pt-2 pb-5">
            <CommentComposer ref={composerRef} taskId={taskId} />
          </div>
        )}
      </TabsContent>
      <TabsContent
        value="links"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col px-5 pb-5"
      >
        <TaskRelationshipsPanel
          key={linkRequestKey}
          initialLink={linkRequest}
        />
      </TabsContent>
    </Tabs>
  );
}
