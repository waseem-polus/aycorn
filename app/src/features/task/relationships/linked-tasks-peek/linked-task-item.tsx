import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TypePriorityMark } from "@/features/task/shared/type-priority-mark";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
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
  className,
}: {
  /** The task whose links are listed, not the linked one. */
  taskId: number;
  relationship: TaskRelationship;
  onLeave: () => void;
  onMenuOpen?: () => void;
  /** Restyles the row for where it sits, such as its hover color. */
  className?: string;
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
        "flex items-center gap-3 px-3 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent data-[state=open]:bg-accent",
        isMobile && "min-h-16 rounded-md text-base",
        className,
      )}
    >
      <TypePriorityMark type={task.Type} priority={task.Priority} size="md" />
      {/* Title over where the task lives, as the task row has it. */}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="self-start max-w-full truncate">
              {task.Name || "Untitled Task"}
            </span>
          </TooltipTrigger>
          {task.Name && <TooltipContent>{task.Name}</TooltipContent>}
        </Tooltip>
        <ChecklistFact
          projectName={task.ProjectName || "Untitled Project"}
          checklistName={task.ChecklistName}
          className={cn("max-w-full", isMobile && "text-sm")}
        />
      </span>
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
