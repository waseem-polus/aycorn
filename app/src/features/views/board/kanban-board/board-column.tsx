import type { ReactNode, SyntheticEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ItemGroup } from "@/components/ui/item";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { KanbanItem } from "@/components/project/views/kanbanView/kanban-item";
import { stageTintClass } from "@/features/stage/stage-visual";
import type { BoardColumn as Column } from "@/features/views/board/board-columns";
import { useRestoredScroll } from "@/features/navigation/useRestoredScroll";
import { useDropZone } from "@/hooks/useDropZone";
import { useIsMobile } from "@/hooks/useMobile";
import { useMergedRefs } from "@/hooks/useMergedRefs";
import { cn } from "@/lib/utils";
import type { Stage } from "@/types/types";

type DragListeners = Record<string, (e: SyntheticEvent) => void>;

type Props = {
  column: Column;
  /** The stage a card should name, if any. */
  cardStage: (task: Column["tasks"][number]) => Stage | undefined;
  getItemProps?: (
    id: string,
    opts?: { listeners?: DragListeners },
  ) => Record<string, unknown>;
  lastDrop?: {
    taskIds: Set<number>;
    columnKey: string;
    animClass: string;
  } | null;
  /** The column's create control, when the surface supports creating here. */
  create?: ReactNode;
};

/** One board column: header (marker, label, count, description) over a drop zone of cards. */
export function BoardColumn({
  column,
  cardStage,
  getItemProps,
  lastDrop,
  create,
}: Props) {
  const { setNodeRef, isOver } = useDropZone(column.key);
  const listRef = useMergedRefs(
    setNodeRef,
    useRestoredScroll(`column-${column.key}`),
  );
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  // Desktop only: cards glide to close the gap a card leaves, or to make room
  // for one arriving.
  const glide = !isMobile && !reduceMotion;
  // Positions are compared only when this changes, not on every render.
  const cardOrder = column.tasks.map((t) => t.ID).join();

  const arrived = (taskId: number) =>
    lastDrop?.columnKey === column.key && lastDrop.taskIds.has(taskId);

  return (
    <div
      data-column={column.key}
      className="min-w-64 w-full overflow-hidden flex flex-col gap-2 p-1 h-full min-h-full"
    >
      <div className="flex justify-between items-center shrink">
        <div className="p-2 flex-1 min-w-0">
          <span className="flex items-center gap-2 text-foreground">
            {column.marker}
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate">{column.label}</span>
              </TooltipTrigger>
              <TooltipContent>{column.label}</TooltipContent>
            </Tooltip>
            <Badge variant="outline" className="size-5">
              {column.tasks.length}
            </Badge>
          </span>

          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-muted-foreground text-sm h-5 block truncate">
                {column.description}
              </span>
            </TooltipTrigger>
            {column.description && (
              <TooltipContent>{column.description}</TooltipContent>
            )}
          </Tooltip>
        </div>
        {create}
      </div>
      <ItemGroup
        className={cn(
          "h-full overflow-y-scroll w-full min-w-0 overflow-x-visible flex flex-col gap-2 p-2 rounded-xl",
          isOver && stageTintClass(column.color),
        )}
        ref={listRef}
      >
        {column.tasks.map((task) => (
          <motion.div
            key={task.ID}
            layout={glide ? "position" : false}
            layoutDependency={cardOrder}
            transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
            className={cn(
              "rounded-lg",
              arrived(task.ID) && "animate-card-arrived",
            )}
          >
            <KanbanItem
              task={task}
              stage={cardStage(task)}
              getItemProps={getItemProps}
              animClass={arrived(task.ID) ? lastDrop?.animClass : undefined}
            />
          </motion.div>
        ))}
      </ItemGroup>
    </div>
  );
}
