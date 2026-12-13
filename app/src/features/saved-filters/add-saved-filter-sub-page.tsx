import { PlusIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import type { SavedFilter } from "@/features/saved-filters/saved-filter-types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedFilters: SavedFilter[];
  /** Already on the view, so not offered. */
  pinnedIds: number[];
  /** Adds an existing filter to the view; the page closes. */
  onPin: (id: number) => void;
  /** Header plus: a new, empty saved filter on the view, opened to edit. */
  onCreate: () => void;
};

/**
 * Adding a saved filter to a view, as a page over a drawer: search the saved
 * filters not on it yet, or create one with the header's plus. Shared by the
 * saved filters drawer and the view drawer's Saved filters setting.
 */
export function AddSavedFilterSubPage({
  open,
  onOpenChange,
  savedFilters,
  pinnedIds,
  onPin,
  onCreate,
}: Props) {
  const candidates = savedFilters.filter((f) => !pinnedIds.includes(f.ID));

  return (
    <DrawerSubPage
      open={open}
      onOpenChange={onOpenChange}
      title="Add saved filter"
      description="Create a saved filter, or add an existing one to this view."
      actions={
        <DrawerHeaderButton
          label="New saved filter"
          icon={<PlusIcon />}
          onClick={() => {
            onOpenChange(false);
            onCreate();
          }}
        />
      }
    >
      <DrawerOptionList
        label="Saved filters"
        options={candidates.map((f) => ({
          key: f.ID,
          label: f.Name,
          sublabel:
            f.Pins.length > 0
              ? `${f.Pins.length} view${f.Pins.length === 1 ? "" : "s"}`
              : undefined,
        }))}
        selected={[]}
        onSelect={(id) => {
          onOpenChange(false);
          onPin(Number(id));
        }}
        searchPlaceholder="Search filters…"
        emptyMessage={
          savedFilters.length === 0
            ? "No saved filters yet. Create one with +."
            : "Every saved filter is already on this view."
        }
      />
    </DrawerSubPage>
  );
}
