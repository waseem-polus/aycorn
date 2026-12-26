import type { Ref } from "react";
import { motion } from "framer-motion";
import type { BoardColumn as Column } from "@/features/views/board/board-columns";
import { DropBucket } from "@/features/views/board/kanban-board/drop-bucket";
import type { ChecklistTask } from "@/types/types";

type Props = {
  columns: Column[];
  task: ChecklistTask;
  ref: Ref<HTMLUListElement>;
};

/**
 * Covers the board while a card is dragged on a phone, so every destination is
 * on screen at once and no horizontal scrolling is needed. Columns that would
 * refuse the card are left out.
 */
export function DropBucketList({ columns, task, ref }: Props) {
  return (
    <motion.ul
      ref={ref}
      aria-label="Move to"
      className="absolute inset-0 z-10 flex flex-col gap-2 overflow-y-auto bg-background p-1"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // Untouchable on the way out, so it never blocks the board.
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      {columns
        .filter((column) => !column.rejects(task))
        .map((column, index) => (
          <DropBucket
            key={column.key}
            column={column}
            index={index}
            isCurrent={column.tasks.some((t) => t.ID === task.ID)}
          />
        ))}
    </motion.ul>
  );
}
