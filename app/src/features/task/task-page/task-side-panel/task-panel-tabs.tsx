import type { RefObject } from "react";
import { TabsContent } from "@/components/ui/tabs";
import { TaskPropertiesList } from "@/features/task/properties/task-properties-list";
import {
  TaskRelationshipsPanel,
  type NewLinkRequest,
} from "@/features/task/relationships/task-relationships-panel";
import { TaskActivity } from "@/features/task/activity/task-activity";
import { CommentComposer } from "@/features/task/activity/task-activity/comment-composer";
import { TaskLinkProgressCards } from "@/features/task/task-page/task-side-panel/task-link-progress-cards";
import type { Task } from "@/types/types";

/** The Details, Activity and Links tab bodies. Must render inside `Tabs`. */
export function TaskPanelTabsContent({
  onOpenLinks,
  onChange,
  propertiesRef,
  composerRef,
  taskId,
  linkRequest,
  linkRequestKey,
}: {
  onOpenLinks: () => void;
  onChange: (task: Task) => void;
  propertiesRef: RefObject<HTMLElement | null>;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  taskId: number;
  /** The pending "Add task link" request the links list opens on. */
  linkRequest: NewLinkRequest | null;
  /** Remounts the links list per request; it reads the request on mount. */
  linkRequestKey: number;
}) {
  return (
    <>
      {/* All stay mounted so switching tabs keeps the links search, the
          activity scroll position and a half-written comment. */}
      <TabsContent
        value="details"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col"
      >
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-5">
          <TaskLinkProgressCards
            taskId={taskId}
            className="mb-5"
            onOpenLinks={onOpenLinks}
          />
          <section ref={propertiesRef} className="flex flex-col gap-3">
            <TaskPropertiesList onChange={onChange} />
          </section>
        </div>
      </TabsContent>
      <TabsContent
        value="activity"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col"
      >
        {/* The composer leads, above the newest-first timeline it posts into. */}
        {taskId !== 0 && (
          <div className="shrink-0 px-5 pt-2 pb-1">
            <CommentComposer ref={composerRef} taskId={taskId} />
          </div>
        )}
        <TaskActivity key={taskId} taskId={taskId} />
      </TabsContent>
      <TabsContent
        value="links"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col px-5 pt-2 pb-5"
      >
        <TaskRelationshipsPanel
          key={linkRequestKey}
          initialLink={linkRequest}
        />
      </TabsContent>
    </>
  );
}
