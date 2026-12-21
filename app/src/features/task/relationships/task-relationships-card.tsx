import { useContext, useEffect, useState } from "react";
import { DrawerNested, DrawerTrigger } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import {
  stageBadgeClass,
  stageStrokeClass,
} from "@/features/stage/stage-palette";
import { TaskRelationshipsDrawer } from "@/features/task/relationships/task-relationships-drawer";
import type { NewLinkRequest } from "@/features/task/relationships/task-relationships-panel";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useIsMobile } from "@/hooks/useMobile";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  EnclosingTaskDrawerContext,
  useEnclosingTaskDrawer,
} from "@/features/task/task-drawer/enclosing-task-drawer-context";
import {
  groupRelationshipsByType,
  toRelationshipSections,
  type RelationshipSection,
} from "@/features/task/relationships/relationships-grouping";

const sectionLabel = (section: RelationshipSection) => {
  const total = section.relationships.length;

  return (
    <>
      <span className="font-light">{section.label}</span> {total}
    </>
  );
};

export function TaskRelationshipsCard({
  linkRequest = null,
}: {
  /**
   * Set to a new object to open the drawer on the task picker for that link
   * (the "Add task link" command). Each new object is one request.
   */
  linkRequest?: NewLinkRequest | null;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [handledRequest, setHandledRequest] = useState<NewLinkRequest | null>(
    null,
  );
  // The drawer reads its initial link on mount; remount it per request.
  const [requestCount, setRequestCount] = useState(0);
  if (linkRequest && linkRequest !== handledRequest) {
    setHandledRequest(linkRequest);
    setRequestCount((count) => count + 1);
    setOpen(true);
  }
  const { state: task } = useContext(TaskContext);
  const { data, isError } = useTaskRelationshipsQuery(task.ID);

  // The links drawer stacks on the task drawer, so "close the drawer I'm in"
  // from inside it must close both.
  const parentDrawer = useEnclosingTaskDrawer();
  const enclosingDrawer = {
    close: () => {
      setOpen(false);
      parentDrawer?.close();
    },
  };

  useEffect(() => {
    if (isError) toast.error("Failed to load linked tasks");
  }, [isError]);

  const relationships = data ?? [];
  const sections = toRelationshipSections(groupRelationshipsByType(relationships));
  const total = relationships.length;

  return (
    <DrawerNested
      direction={isMobile ? "bottom" : "right"}
      handleOnly={!isMobile}
      open={open}
      onOpenChange={setOpen}
    >
      <DrawerTrigger asChild>
        <div className="relative flex justify-between items-start gap-3">
            <span className="text-sm font-medium flex items-center gap-2 text-muted-foreground min-w-1/5 sm:min-w-1/7 min-h-9 align-middle">
                Links
            </span>

                  <Button variant="outline" className={cn("flex gap-2 px-3 w-full h-fit min-h-9 justify-start items-start flex-1 min-w-0")}>
                      <LinkIcon className="stroke-muted-foreground size-3.5 shrink mt-1" />
                {total === 0 ? (
                    <>
                        <span className="text-muted-foreground text-sm">
                            Manage links
                        </span>
                    </>
                ) : (
                    <span className="flex shrink gap-1 sm:gap-2 min-w-0 flex-wrap">
                    {sections.map((section) => (
                        <Badge
                            key={section.key}
                            className={stageBadgeClass(section.type.Color)}
                        >
                            <DynamicIcon
                                name={section.type.Icon as IconName}
                                className={stageStrokeClass(section.type.Color)}
                                fallback={() => <LinkIcon />}
                            />
                            {sectionLabel(section)}
                        </Badge>
                    ))}
                    </span>
                )}
            </Button>
        </div>
      </DrawerTrigger>
      <EnclosingTaskDrawerContext.Provider value={enclosingDrawer}>
        <TaskRelationshipsDrawer
          key={requestCount}
          initialLink={handledRequest}
        />
      </EnclosingTaskDrawerContext.Provider>
    </DrawerNested>
  );
}
