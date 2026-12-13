import type { BoardSavedFiltersAPI } from "@/features/saved-filters/hooks/useBoardSavedFilters";
import { SavedFilterChips } from "@/features/saved-filters/saved-filter-bar/saved-filter-chips";
import { SavedFiltersDrawer } from "@/features/saved-filters/saved-filter-bar/saved-filters-drawer";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { useIsMobile } from "@/hooks/useMobile";

type Props = {
  api: BoardSavedFiltersAPI;
  /** The values the condition editor offers on this board. */
  sources: ConditionOptionSources;
};

/**
 * A board's saved filters: toggles that stack, each ANDed onto the tasks
 * shown. A row of chips on desktop; on mobile, where a chip row is too
 * cramped to use, one button that opens them in a drawer.
 */
export function SavedFilterBar(props: Props) {
  const isMobile = useIsMobile();
  return isMobile ? (
    <SavedFiltersDrawer {...props} />
  ) : (
    <SavedFilterChips {...props} />
  );
}
