import { useState } from "react";
import type { TaskRelationship } from "@/types/types";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link } from "@tanstack/react-router";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { useEnclosingTaskDrawer } from "@/features/task/task-drawer/enclosing-task-drawer-context";
import { useTaskSheet } from "@/features/task/task-page/hooks/useTaskSheet";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import { RelationshipTaskMenu } from "@/features/task/relationships/task-relationships-panel/relationship-task-menu";

export function RelationshipTaskRow({
  relationship,
}: {
  relationship: TaskRelationship;
}) {
  const task = relationship.Other;
  const { openTask } = useTaskDrawer();
  const enclosingDrawer = useEnclosingTaskDrawer();
  const [menuOpen, setMenuOpen] = useState(false);
  // A phone gets 16px names and 20px icons, like the drawer's option rows.
  const isMobile = useIsMobile();
  const { openLink } = useTaskSheet();

  // Inside a task drawer the row goes to the linked task's full page (closing
  // the drawer first, so its pending edits are saved). Outside one — on the
  // full task page — a plain click opens it in the side drawer instead; a
  // modified click still follows the link (e.g. Cmd-click for a new tab). On a
  // phone it opens as a page over the links list.
  const handleClick = (e: React.MouseEvent) => {
    if (enclosingDrawer) {
      enclosingDrawer.close();
      return;
    }
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    if (isMobile) openLink(relationship.ID);
    else openTask(task.ID);
  };

  const row = (
    <Link
      to="/task/$taskId"
      params={{ taskId: task.ID.toString() }}
      onClick={handleClick}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 border-b border-border last:border-b-0 hover:bg-accent data-[state=open]:bg-accent",
        isMobile && "min-h-16 py-3",
      )}
    >
      <TaskTypeIcon
        type={task.Type}
        className={cn(isMobile && "[&_svg]:size-5")}
      />

      <span className="flex flex-col min-w-0 flex-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className={cn(
                "self-start max-w-full truncate text-sm font-medium",
                isMobile && "text-base",
              )}
            >
              {task.Name || "Untitled Task"}
            </span>
          </TooltipTrigger>
          {task.Name && <TooltipContent>{task.Name}</TooltipContent>}
        </Tooltip>
        <span
          className={cn(
            "self-start max-w-full truncate text-xs text-muted-foreground",
            isMobile && "text-sm",
          )}
        >
          {task.ProjectName} · {task.ChecklistName}
        </span>
      </span>

      <span className="shrink-0">
        <WorkflowStageChip
          stage={task.Stage}
          className={cn("text-xs", isMobile && "text-sm [&_svg]:size-4")}
        />
      </span>

      <TaskPriorityIcon
        variant={task.Priority}
        className={cn("shrink-0", isMobile && "size-5")}
      />
    </Link>
  );

  // No long-press menu on a phone: the linked task's page has its actions.
  if (isMobile) return row;

  // Row actions live in a right-click (or Shift+F10 / Menu key) menu, opened
  // at the pointer, so the row's right edge stays free for its icons.
  return (
    <ContextMenu onOpenChange={setMenuOpen}>
      <ContextMenuTrigger asChild>{row}</ContextMenuTrigger>
      {menuOpen && <RelationshipTaskMenu relationship={relationship} />}
    </ContextMenu>
  );
}
