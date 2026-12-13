import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DrawerPageStack } from "@/features/drawer-pages/drawer-page-stack";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import type { BoardSavedFiltersAPI } from "@/features/saved-filters/hooks/useBoardSavedFilters";
import { useSavedFilterShortcuts } from "@/features/saved-filters/hooks/useSavedFilterShortcuts";
import { EditSavedFilterPage } from "@/features/saved-filters/saved-filter-bar/saved-filters-drawer/edit-saved-filter-page";
import { PinnedFiltersPage } from "@/features/saved-filters/saved-filter-bar/saved-filters-drawer/pinned-filters-page";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { useBoardToolbarRequest } from "@/features/views/board-toolbar/board-toolbar-requests";
import { cn } from "@/lib/utils";

type Props = {
  api: BoardSavedFiltersAPI;
  sources: ConditionOptionSources;
};

/** The drawer's pages: the view's filters, or editing one. Add is a sub-page of the list. */
type Page =
  | { kind: "list" }
  /** `isNew` focuses the name, ready to type (create-empty-then-edit). */
  | { kind: "edit"; id: number; isNew: boolean };

/**
 * The saved filter bar on mobile: one button, labelled with how many filters
 * are on, that opens a drawer. The drawer lists the view's filters as
 * toggles, with Add in the header, and opens a filter's editor as its own page.
 * Escape goes back a page, then closes.
 */
export function SavedFiltersDrawer({ api, sources }: Props) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<Page>({ kind: "list" });
  const activeCount = api.active.length;

  useSavedFilterShortcuts(
    api.pinned.map((f) => f.ID),
    api.toggle,
    api.clearAll,
  );

  const openOn = (next: Page) => {
    setPage(next);
    setOpen(true);
  };

  /** Create-empty-then-edit: the new filter opens on its editor, name selected. */
  const createFilter = async (viewId?: number) => {
    const created = await api.create("Untitled filter", undefined, viewId);
    if (created) openOn({ kind: "edit", id: created.ID, isNew: true });
  };

  useBoardToolbarRequest(
    "createSavedFilter",
    ({ viewId }) => void createFilter(viewId),
  );

  const toList = () => setPage({ kind: "list" });

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-label={
          activeCount > 0 ? `Saved filters, ${activeCount} on` : "Saved filters"
        }
        className={cn(
          "relative shrink-0",
          activeCount > 0 &&
            // The outline variant's dark styles win unless overridden too.
            "border-primary/40 bg-accent text-accent-foreground dark:border-primary/40 dark:bg-accent dark:hover:bg-accent",
        )}
        onClick={() => openOn({ kind: "list" })}
      >
        Saved Filters
        <ChevronDownIcon />
        {activeCount > 0 && (
          <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px]">
            {activeCount}
          </Badge>
        )}
      </Button>

      <ExpandableDrawer
        open={open}
        onOpenChange={setOpen}
        onEscapeKeyDown={(e) => {
          if (page.kind === "list") return;
          e.preventDefault();
          toList();
        }}
      >
        <DrawerPageStack
          pageKey={page.kind === "edit" ? `edit:${page.id}` : page.kind}
          depth={page.kind === "list" ? 0 : 1}
        >
          {page.kind === "list" && (
            <PinnedFiltersPage
              api={api}
              onCreate={() => void createFilter()}
              onEdit={(id) => {
                // Editing previews live, so it turns the filter on.
                api.setActive(id, true);
                setPage({ kind: "edit", id, isNew: false });
              }}
            />
          )}
          {page.kind === "edit" && (
            <EditSavedFilterPage
              key={page.id}
              api={api}
              sources={sources}
              id={page.id}
              isNew={page.isNew}
              onBack={toList}
            />
          )}
        </DrawerPageStack>
      </ExpandableDrawer>
    </>
  );
}
