import {
  DndContext,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { SavedFilter } from "@/features/saved-filters/saved-filter-types";
import { PinnedFilterRow } from "@/features/views/view-menu/saved-filters-flyout/pinned-filter-row";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";

type Props = {
  pinned: SavedFilter[];
  /** The new pinned IDs, in order, after a remove or reorder. */
  onChange: (ids: number[]) => void;
};

/** A view's pinned saved filters: drag a grip (or Space, arrows, Space) to reorder, × to remove. */
export function PinnedFilterList({ pinned, onChange }: Props) {
  const ids = pinned.map((f) => f.ID);

  const sensors = useSensors(
    useSensor(ScrollSafePointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onChange(
      arrayMove(
        ids,
        ids.indexOf(Number(active.id)),
        ids.indexOf(Number(over.id)),
      ),
    );
  };

  if (pinned.length === 0) {
    return (
      <div className="rounded-md border border-dashed px-3 py-3 text-center text-sm text-muted-foreground">
        No saved filters on this view.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-0.5">
          {pinned.map((filter) => (
            <PinnedFilterRow
              key={filter.ID}
              filter={filter}
              onRemove={() => onChange(ids.filter((id) => id !== filter.ID))}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
