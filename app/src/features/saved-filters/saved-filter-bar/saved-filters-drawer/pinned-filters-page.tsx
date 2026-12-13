import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { PlusIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { AddSavedFilterSubPage } from "@/features/saved-filters/add-saved-filter-sub-page";
import type { BoardSavedFiltersAPI } from "@/features/saved-filters/hooks/useBoardSavedFilters";
import { PinnedFilterRow } from "@/features/saved-filters/saved-filter-bar/saved-filters-drawer/pinned-filters-page/pinned-filter-row";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";

type Props = {
  api: BoardSavedFiltersAPI;
  /** Creates an empty saved filter on this view and opens its editor. */
  onCreate: () => void;
  onEdit: (id: number) => void;
};

/**
 * The saved filters drawer's first page: Add (+) in the header, opening
 * `AddSavedFilterSubPage` over the drawer, then the view's
 * pinned filters in bar order — each a switch that stacks onto the others,
 * plus Edit. Drag a grip (or focus it and use Space, arrows, Space) to
 * reorder; the bar follows.
 */
export function PinnedFiltersPage({ api, onCreate, onEdit }: Props) {
  const [adding, setAdding] = useState(false);
  const { pinned } = api;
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
    api.reorder(
      arrayMove(
        ids,
        ids.indexOf(Number(active.id)),
        ids.indexOf(Number(over.id)),
      ),
    );
  };

  return (
    <>
      <DrawerPageHeader
        title="Saved filters"
        description="Turn the view's saved filters on and off, reorder, add or edit them."
        actions={
          <DrawerHeaderButton
            label="Add saved filter"
            icon={<PlusIcon />}
            onClick={() => setAdding(true)}
          />
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-2" data-vaul-no-drag>
        {pinned.length === 0 ? (
          <div className="m-2 rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
            No saved filters on this view yet.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={onDragEnd}
          >
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              <ul aria-label="Saved filters" className="flex flex-col gap-0.5">
                {pinned.map((filter) => (
                  <PinnedFilterRow
                    key={filter.ID}
                    filter={filter}
                    active={api.isActive(filter.ID)}
                    edited={api.isEdited(filter)}
                    onActiveChange={(on) => api.setActive(filter.ID, on)}
                    onEdit={() => onEdit(filter.ID)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>
      <AddSavedFilterSubPage
        open={adding}
        onOpenChange={setAdding}
        savedFilters={api.savedFilters}
        pinnedIds={ids}
        onPin={(id) => void api.pin(id)}
        onCreate={onCreate}
      />
    </>
  );
}
