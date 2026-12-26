import { GripVertical } from "lucide-react";
import type { ChecklistTask } from "@/types/types";

/**
 * What follows the finger on a phone: the task's name only, small enough to
 * leave the drop buckets readable. Centered in the overlay's card-sized box,
 * then lifted so the finger doesn't hide it or the bucket's name.
 */
export function DraggedTaskChip({ task }: { task: ChecklistTask }) {
  return (
    <div className="flex h-full -translate-y-10 items-center justify-center">
      <div className="flex min-h-12 w-56 items-center gap-2 rounded-lg border border-border bg-popover px-3 text-popover-foreground shadow-lg rotate-1">
        <span className="min-w-0 flex-1 truncate">
          {task.Name || "Untitled Task"}
        </span>
        <GripVertical className="size-4 text-muted-foreground" />
      </div>
    </div>
  );
}
