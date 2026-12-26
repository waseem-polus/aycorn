import { useState } from "react";
import type { BoardColumn } from "@/features/views/board/board-columns";

/**
 * Takes dropped cards out of the column they're leaving in the same render as
 * the drop. The mutation's optimistic update lands a few frames later, and
 * until then the card would flash back where it came from.
 */
export function useLeavingCards(columns: BoardColumn[]) {
  // Task id -> key of the column it was dropped on.
  const [leaving, setLeaving] = useState<ReadonlyMap<number, string>>(
    new Map(),
  );

  /** Returns the call to make once the move has settled, either way. */
  const markLeaving = (taskIds: number[], columnKey: string) => {
    setLeaving((prev) => {
      const next = new Map(prev);
      for (const id of taskIds) next.set(id, columnKey);
      return next;
    });
    return () =>
      setLeaving((prev) => {
        const next = new Map(prev);
        for (const id of taskIds) next.delete(id);
        return next;
      });
  };

  const shownColumns = leaving.size
    ? columns.map((column) => ({
        ...column,
        tasks: column.tasks.filter(
          (t) => (leaving.get(t.ID) ?? column.key) === column.key,
        ),
      }))
    : columns;

  return { shownColumns, markLeaving };
}
