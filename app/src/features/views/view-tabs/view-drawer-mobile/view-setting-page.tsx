import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { BoardViewsAPI } from "@/features/views/hooks/useBoardViews";
import { LayoutFlyout } from "@/features/views/view-menu/layout-flyout";
import { DataSourceSettingPage } from "@/features/views/view-tabs/view-drawer-mobile/data-source-setting-page";
import { GroupBySettingPage } from "@/features/views/view-tabs/view-drawer-mobile/group-by-setting-page";
import { SavedFiltersSettingPage } from "@/features/views/view-tabs/view-drawer-mobile/saved-filters-setting-page";
import { SortSettingPage } from "@/features/views/view-tabs/view-drawer-mobile/sort-setting-page";
import type { Flyout } from "@/features/views/view-menu/view-menu-body";
import type { BoardView, ViewPatch } from "@/features/views/view-types";

type Props = {
  view: BoardView;
  api: BoardViewsAPI;
  sources: ConditionOptionSources;
  setting: Flyout;
  onBack: () => void;
  /** Creates a saved filter on this view and opens its editor. */
  onCreateSavedFilter: () => void;
};

/**
 * One view setting's editor as a drawer page. Each has a touch-first page of
 * its own (with its own header and header actions) except Layout, which
 * reuses the desktop flyout's editor at the drawer's full width.
 */
export function ViewSettingPage({
  view,
  api,
  sources,
  setting,
  onBack,
  onCreateSavedFilter,
}: Props) {
  const onUpdate = (patch: ViewPatch) => void api.update(view.ID, patch);

  switch (setting) {
    case "groupBy":
      return (
        <GroupBySettingPage
          view={view}
          board={api.board}
          onUpdate={onUpdate}
          onBack={onBack}
        />
      );
    case "sort":
      return (
        <SortSettingPage
          view={view}
          board={api.board}
          onChange={(sort) => onUpdate({ sort })}
          onBack={onBack}
        />
      );
    case "filter":
      return (
        <DataSourceSettingPage
          view={view}
          sources={sources}
          onUpdate={onUpdate}
          onBack={onBack}
        />
      );
    case "savedFilters":
      return (
        <SavedFiltersSettingPage
          view={view}
          onBack={onBack}
          onCreate={onCreateSavedFilter}
        />
      );
    case "layout":
      return (
        <>
          <DrawerPageHeader
            title="Layout"
            description={`The ${view.Name} view's layout.`}
            onBack={onBack}
          />
          <div className="min-h-0 flex-1 overflow-y-auto p-4" data-vaul-no-drag>
            <LayoutFlyout
              type={view.Type}
              onChange={(type) => onUpdate({ type })}
            />
          </div>
        </>
      );
  }
}
