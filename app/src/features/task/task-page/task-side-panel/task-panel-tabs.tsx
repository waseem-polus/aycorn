import type { RefObject } from "react";
import { TabsContent } from "@/components/ui/tabs";
import { TaskPropertiesList } from "@/features/task/properties/task-properties-list";
import {
  TaskRelationshipsPanel,
  type NewLinkRequest,
} from "@/features/task/relationships/task-relationships-panel";
import { TaskActivityPanel } from "@/features/task/activity/task-activity-panel";
import { TaskDatePlanCard } from "@/features/task/date-plan/task-date-plan-card";
import { TaskLinkSections } from "@/features/task/task-page/task-side-panel/task-link-sections";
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
          <section ref={propertiesRef} className="flex flex-col gap-3">
            <TaskPropertiesList onChange={onChange} />
          </section>
          <TaskDatePlanCard
            key={taskId}
            className="mt-5"
            onChange={onChange}
            propertiesRef={propertiesRef}
          />
          <TaskLinkSections
            taskId={taskId}
            className="mt-4"
            onOpenLinks={onOpenLinks}
          />
        </div>
      </TabsContent>
      <TabsContent
        value="activity"
        forceMount
        className="data-[state=inactive]:hidden min-h-0 flex flex-col"
      >
        <TaskActivityPanel taskId={taskId} composerRef={composerRef} />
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
