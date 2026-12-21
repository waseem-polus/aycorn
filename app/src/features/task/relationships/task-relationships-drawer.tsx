import { LinkIcon } from "lucide-react";
import {
  TaskRelationshipsPanel,
  type NewLinkRequest,
} from "@/features/task/relationships/task-relationships-panel";
import { TaskNestedDrawerContent } from "@/features/task/task-drawer/task-nested-drawer-content";

export function TaskRelationshipsDrawer({
  initialLink = null,
}: {
  /** Opens straight on the task picker for this link. Read on mount only. */
  initialLink?: NewLinkRequest | null;
}) {
  return (
    <TaskNestedDrawerContent
      icon={LinkIcon}
      title="Linked Tasks"
      description="View and edit linked tasks"
    >
      {/* Inset as the task page's Links tab insets it. */}
      <div className="flex min-h-0 flex-1 flex-col px-5 pt-2 pb-5">
        <TaskRelationshipsPanel initialLink={initialLink} />
      </div>
    </TaskNestedDrawerContent>
  );
}
