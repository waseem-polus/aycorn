import { toast } from "sonner";
import { viewFilters } from "@/features/saved-filters/board";
import { useSavedFilterMutations } from "@/features/saved-filters/queries/useSavedFilterMutations";
import { useSavedFiltersQuery } from "@/features/saved-filters/queries/useSavedFiltersQuery";
import type { BoardView } from "@/features/views/view-types";

/**
 * Any view's pinned saved filters, in bar order, and `save` to replace them
 * (add, remove and reorder are all one PUT). For the view menu, which edits
 * views other than the active one; the bar itself uses `useBoardSavedFilters`.
 */
export const useViewPinnedFilters = (view: BoardView) => {
  const { data: savedFilters = [] } = useSavedFiltersQuery();
  const { setViewFilters } = useSavedFilterMutations();
  const pinned = viewFilters(savedFilters, view.ID);
  const ids = pinned.map((f) => f.ID);

  const save = (next: number[]) =>
    setViewFilters.mutate(
      { view, ids: next },
      {
        onError: () =>
          toast.error("Couldn't update the view's saved filters. Try again."),
      },
    );

  return { savedFilters, pinned, ids, save };
};
