import { Link } from "@tanstack/react-router";
import { Maximize2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DRAWER_ICON_BUTTON } from "@/features/drawer-pages/drawer-sizes";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useTaskSheet } from "@/features/task/task-page/hooks/useTaskSheet";
import { LinkedTaskDetails } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-details";
import { RemoveLinkAction } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/remove-link-action";
import type { TaskRelationship } from "@/types/types";

type Props = {
  /** The current task's links; undefined while they load. */
  relationships: TaskRelationship[] | undefined;
};

/**
 * On a phone, a linked task opens as a page over the links list: enough to see
 * what it is and move it along, without leaving the current task. Working on
 * it happens on its full page, a button in the header.
 */
export function LinkedTaskSubPage({ relationships }: Props) {
  const { sheet, back } = useTaskSheet();
  const linkId = sheet?.linkId;
  const relationship = relationships?.find((rel) => rel.ID === linkId);

  return (
    <DrawerSubPage
      open={linkId !== undefined}
      onOpenChange={(open) => {
        if (!open) back();
      }}
      inHistory
      title="Linked task"
      description="See the linked task and change its main properties."
      actions={
        relationship && (
          <>
            <RemoveLinkAction relationship={relationship} onRemoved={back} />
            <Button
              asChild
              variant="ghost"
              size="icon"
              className={DRAWER_ICON_BUTTON}
            >
              {/* Replaces this page's history entry, so Back from the full page
                  returns to the links list. */}
              <Link
                to="/task/$taskId"
                params={{ taskId: String(relationship.Other.ID) }}
                replace
                aria-label="Open full page"
              >
                <Maximize2Icon />
              </Link>
            </Button>
          </>
        )
      }
    >
      {relationship ? (
        <LinkedTaskDetails key={relationship.ID} relationship={relationship} />
      ) : (
        <p className="p-6 text-center text-sm text-muted-foreground">
          {relationships ? "This task is no longer linked." : "Loading…"}
        </p>
      )}
    </DrawerSubPage>
  );
}
