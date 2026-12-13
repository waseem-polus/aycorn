import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SavedFilterLabel } from "@/features/saved-filters/saved-filter-label";
import type { SavedFilter } from "@/features/saved-filters/saved-filter-types";
import { cn } from "@/lib/utils";

type Props = {
  filter: SavedFilter;
  active: boolean;
  edited: boolean;
  onActiveChange: (on: boolean) => void;
  onEdit: () => void;
};

/**
 * One pinned filter in the drawer: [grip] [name … switch] [edit]. Only the
 * grip drags (the row scrolls on touch), as on every mobile list.
 */
export function PinnedFilterRow({
  filter,
  active,
  edited,
  onActiveChange,
  onEdit,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: filter.ID });

  return (
    <li
      ref={setNodeRef}
      data-task-card=""
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative flex items-center gap-1 rounded-md bg-popover",
        isDragging && "z-10 shadow-lg ring-1 ring-border",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        data-drag-handle=""
        style={{ touchAction: "none" }}
        aria-label={`Reorder ${filter.Name}`}
        className="flex h-11 w-8 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <label className="flex h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 text-sm hover:bg-accent has-focus-visible:bg-accent">
        <SavedFilterLabel filter={filter} edited={edited} className="flex-1" />
        <Switch checked={active} onCheckedChange={onActiveChange} />
      </label>
      <Button
        variant="ghost"
        size="icon"
        className="size-11 shrink-0 text-muted-foreground"
        aria-label={`Edit ${filter.Name}`}
        onClick={onEdit}
      >
        <SlidersHorizontalIcon />
      </Button>
    </li>
  );
}
