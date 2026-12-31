import { useBoardFilter } from "@/features/saved-filters/hooks/useBoardFilter";
import { useCollapsedGroups } from "@/features/views/hooks/useCollapsedGroups";
import type { BoardView, Granularity, GroupByKey, SortRule } from "@/features/views/view-types";

export type UpcomingViewSettings = {
  /** Null for an ungrouped list. */
  groupBy: GroupByKey | null;
  granularity: Granularity;
  /** The view's sort rules (empty for the default order). */
  sort: SortRule[];
};

const UPCOMING_BOARD = { surface: "upcoming" } as const;

/**
 * /upcoming's filters for the view being shown: its ad-hoc drawer filters
 * and pinned saved filters (both per view), and the view's grouping
 * and collapsed groups. Grouping lives on the view row and is changed in the
 * view's settings.
 */
export function useUpcomingFilters(view: BoardView | null) {
  const filtersApi = useBoardFilter(UPCOMING_BOARD, view);
  const collapsed = useCollapsedGroups(
    view ? `aycorn.upcoming.view.${view.ID}.collapsed` : "aycorn.upcoming.collapsed",
  );

  const settings: UpcomingViewSettings = {
    groupBy: view ? view.GroupBy : "timePlanned",
    granularity: view?.GroupOptions.granularity ?? "week",
    sort: view?.Sort ?? [],
  };

  return {
    ...filtersApi,
    view: settings,
    ...collapsed,
  };
}
