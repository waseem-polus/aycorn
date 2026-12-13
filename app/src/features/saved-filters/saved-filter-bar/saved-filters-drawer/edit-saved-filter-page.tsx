import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { BoardSavedFiltersAPI } from "@/features/saved-filters/hooks/useBoardSavedFilters";
import { FilterEditor } from "@/features/saved-filters/saved-filter-bar/saved-filters-drawer/edit-saved-filter-page/filter-editor";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";

type Props = {
  api: BoardSavedFiltersAPI;
  sources: ConditionOptionSources;
  id: number;
  /** Just created: focus and select the placeholder name. */
  isNew: boolean;
  onBack: () => void;
};

/**
 * A saved filter's editor as a drawer page — what the chip's popover and
 * Rename do on desktop. The name saves on blur or Enter. Condition edits apply
 * to the board live as a local draft, committed with Save / Save as new /
 * Discard like on desktop.
 */
export function EditSavedFilterPage({
  api,
  sources,
  id,
  isNew,
  onBack,
}: Props) {
  const filter = api.pinned.find((f) => f.ID === id);

  // Unpins only — the filter stays on /filters and other views, so no confirm.
  const remove = async () => {
    await api.unpin(id);
    onBack();
  };

  return filter ? (
    <FilterEditor
      api={api}
      sources={sources}
      filter={filter}
      isNew={isNew}
      onBack={onBack}
      onRemove={() => void remove()}
    />
  ) : (
    <>
      <DrawerPageHeader
        title="Saved filter"
        description="Rename the saved filter and edit its conditions."
        onBack={onBack}
      />
      {/* A filter just created can land a moment before the list refetches. */}
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loading…
      </div>
    </>
  );
}
