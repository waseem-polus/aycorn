import {
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { LinkIcon } from "lucide-react";
import {
  TaskRelationshipsPanel,
  type NewLinkRequest,
} from "@/features/task/relationships/task-relationships-panel";

export function TaskRelationshipsDrawer({
  initialLink = null,
}: {
  /** Opens straight on the task picker for this link. Read on mount only. */
  initialLink?: NewLinkRequest | null;
}) {
  return (
    <DrawerContent className="sm:min-w-2xl p-4 gap-4">
      <DrawerHeader className="p-0 shrink-0">
        <DrawerTitle className="flex gap-2 items-center">
          <LinkIcon className="size-4 stroke-muted-foreground" />
          Linked Tasks
        </DrawerTitle>
        <DrawerDescription className="text-start">
          View and edit linked tasks
        </DrawerDescription>
      </DrawerHeader>
      <TaskRelationshipsPanel initialLink={initialLink} />
    </DrawerContent>
  );
}
