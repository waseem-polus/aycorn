import type { Ref } from "react";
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
    <ul
      ref={ref}
      aria-label="Move to"
      className="absolute inset-0 z-10 flex flex-col gap-2 overflow-y-auto bg-background p-1 animate-in fade-in duration-150"
    >
      {columns
        .filter((column) => !column.rejects(task))
        .map((column) => (
          <DropBucket
            key={column.key}
            column={column}
            isCurrent={column.tasks.some((t) => t.ID === task.ID)}
          />
        ))}
    </ul>
  );
}
