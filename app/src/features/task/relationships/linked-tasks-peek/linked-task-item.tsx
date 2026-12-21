import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { useLinkedTaskClick } from "@/features/task/relationships/hooks/useLinkedTaskClick";
import { RelationshipTaskMenu } from "@/features/task/relationships/task-relationships-panel/relationship-task-menu";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";

/**
 * One linked task, as a link to it. Right-click (or Shift+F10 / Menu key)
 * opens the same menu as the Linked Tasks drawer's rows.
 */
export function LinkedTaskItem({
  taskId,
  relationship,
  onLeave,
  onMenuOpen,
}: {
  /** The task whose links are listed, not the linked one. */
  taskId: number;
  relationship: TaskRelationship;
  onLeave: () => void;
  onMenuOpen?: () => void;
}) {
  const task = relationship.Other;
  const { openTask } = useTaskDrawer();
  const handleClick = useLinkedTaskClick(() => openTask(task.ID), onLeave);
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  const handleMenuOpenChange = (open: boolean) => {
    setMenuOpen(open);
    if (open) onMenuOpen?.();
  };

  const link = (
    <Link
      to="/task/$taskId"
      params={{ taskId: String(task.ID) }}
      onClick={handleClick}
      className={cn(
        "flex items-center gap-2 px-3 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent data-[state=open]:bg-accent",
        isMobile && "min-h-12 gap-3 rounded-md text-base",
      )}
    >
      <TaskTypeIcon
        type={task.Type}
        className={cn(isMobile && "[&_svg]:size-5")}
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="min-w-0 flex-1 truncate">
            {task.Name || "Untitled Task"}
          </span>
        </TooltipTrigger>
        {task.Name && <TooltipContent>{task.Name}</TooltipContent>}
      </Tooltip>
      <WorkflowStageChip
        stage={task.Stage}
        className={cn("shrink-0", isMobile && "text-sm [&_svg]:size-4")}
      />
    </Link>
  );

  // No long-press menu on a phone: the linked task's page has its actions.
  if (isMobile) return link;

  return (
    <ContextMenu onOpenChange={handleMenuOpenChange}>
      <ContextMenuTrigger asChild>{link}</ContextMenuTrigger>
      {menuOpen && (
        <RelationshipTaskMenu
          taskId={taskId}
          relationship={relationship}
          onLeave={onLeave}
        />
      )}
    </ContextMenu>
  );
}
