import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { AddSavedFilterSubPage } from "@/features/saved-filters/add-saved-filter-sub-page";
import { useViewPinnedFilters } from "@/features/views/hooks/useViewPinnedFilters";
import { PinnedFilterList } from "@/features/views/view-menu/saved-filters-flyout/pinned-filter-list";
import type { BoardView } from "@/features/views/view-types";

type Props = {
  view: BoardView;
  onBack: () => void;
  /** Creates a saved filter on this view and opens its editor. */
  onCreate: () => void;
};

/**
 * Saved filters as a drawer page: the view's pinned filters to reorder or
 * remove, and Add (+) in the header — the same Add page as the saved
 * filters drawer.
 */
export function SavedFiltersSettingPage({ view, onBack, onCreate }: Props) {
  const [adding, setAdding] = useState(false);
  const { savedFilters, pinned, ids, save } = useViewPinnedFilters(view);

  return (
    <>
      <DrawerPageHeader
        title="Saved filters"
        description={`The saved filters on the ${view.Name} view's bar.`}
        onBack={onBack}
        actions={
          <DrawerHeaderButton
            label="Add saved filter"
            icon={<PlusIcon />}
            onClick={() => setAdding(true)}
          />
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-3" data-vaul-no-drag>
        <PinnedFilterList pinned={pinned} onChange={save} />
      </div>
      <AddSavedFilterSubPage
        open={adding}
        onOpenChange={setAdding}
        savedFilters={savedFilters}
        pinnedIds={ids}
        onPin={(id) => save([...ids, id])}
        onCreate={onCreate}
      />
    </>
  );
}
