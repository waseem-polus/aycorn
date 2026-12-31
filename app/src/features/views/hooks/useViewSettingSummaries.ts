import { viewFilters } from "@/features/saved-filters/board";
import { definitionRuleCount } from "@/features/saved-filters/filter-definition";
import { useSavedFiltersQuery } from "@/features/saved-filters/queries/useSavedFiltersQuery";
import { GROUP_LABELS, viewTypeLabel } from "@/features/views/view-groupings";
import { sortApplies, sortSummary } from "@/features/views/view-sorts";
import type { BoardView } from "@/features/views/view-types";
import { useIsMobile } from "@/hooks/useMobile";

/**
 * The short value each view setting shows beside its row — shared by the
 * desktop view menu and the mobile views drawer so they can't drift.
 */
export function useViewSettingSummaries(view: BoardView) {
  const { data: savedFilters = [] } = useSavedFiltersQuery();
  const ruleCount = definitionRuleCount(view.Source);
  const pinnedCount = viewFilters(savedFilters, view.ID).length;
  const isMobile = useIsMobile();
  // Calendars place tasks by time; the saved rules wait for a view that lists them.
  const sortEnabled = sortApplies(view.Type, isMobile);

  return {
    layout: viewTypeLabel(view.Type),
    groupBy: view.GroupBy ? GROUP_LABELS[view.GroupBy] : "None",
    sortEnabled,
    sort: sortEnabled ? (sortSummary(view.Sort) ?? "None") : "By time",
    source: ruleCount > 0 ? ruleCount : "None",
    savedFilters: pinnedCount > 0 ? pinnedCount : "None",
  };
}
