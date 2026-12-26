import { motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { stageTintClass } from "@/features/stage/stage-visual";
import type { BoardColumn as Column } from "@/features/views/board/board-columns";
import { bucketId } from "@/features/views/board/kanban-board/bucket-id";
import { useDropZone } from "@/hooks/useDropZone";
import { cn } from "@/lib/utils";

type Props = {
  column: Column;
  /** The column the dragged card is already in; dropping here changes nothing. */
  isCurrent: boolean;
  /** Place in the list, to stagger the entrance. */
  index: number;
};

/** One row of the phone's drop list: a column, shrunk to what identifies it. */
export function DropBucket({ column, isCurrent, index }: Props) {
  const reduceMotion = useReducedMotion();
  const { setNodeRef, isOver } = useDropZone(bucketId(column.key));

  return (
    <motion.li
      ref={setNodeRef}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index * 0.03, 0.15) }}
      className={cn(
        "flex min-h-14 max-h-24 flex-1 items-center gap-3 rounded-xl border border-dashed border-border px-4",
        isCurrent &&
          cn("border-2 border-solid border-foreground/50", stageTintClass(column.color)),
        isOver && cn("border-solid border-primary ring-2 ring-primary", stageTintClass(column.color)),
      )}
    >
      {column.marker}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{column.label}</span>
        {column.description && (
          <span className="block truncate text-sm text-muted-foreground">
            {column.description}
          </span>
        )}
      </span>
      {isCurrent && (
        <Badge>
          <MapPin />
          Current
        </Badge>
      )}
      <Badge variant="outline" className="size-5">
        {column.tasks.length}
      </Badge>
    </motion.li>
  );
}
