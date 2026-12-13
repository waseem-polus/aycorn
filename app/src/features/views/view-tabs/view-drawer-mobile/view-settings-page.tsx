import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  CopyIcon,
  DatabaseIcon,
  FilterIcon,
  GroupIcon,
  LayoutGridIcon,
  TrashIcon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { DrawerActionRow } from "@/features/drawer-pages/drawer-action-row";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerNavRow } from "@/features/drawer-pages/drawer-nav-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { BoardViewsAPI } from "@/features/views/hooks/useBoardViews";
import { useViewSettingSummaries } from "@/features/views/hooks/useViewSettingSummaries";
import type { Flyout } from "@/features/views/view-menu/view-menu-body";
import { ViewMenuHeader } from "@/features/views/view-menu/view-menu-header";
import type { BoardView, ViewPatch } from "@/features/views/view-types";

type Props = {
  view: BoardView;
  api: BoardViewsAPI;
  isFirst: boolean;
  isLast: boolean;
  onBack: () => void;
  onOpenSetting: (setting: Flyout) => void;
  onMove: (delta: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

const icon = "text-muted-foreground";

/**
 * The view menu as a drawer page: Duplicate and Delete in the header, then
 * name and icon, a row per setting (each opening its own page), then move.
 * Same settings as `ViewMenuBody`; views list top to bottom here, so left /
 * right read as up / down. Everything saves as it changes.
 */
export function ViewSettingsPage({
  view,
  api,
  isFirst,
  isLast,
  onBack,
  onOpenSetting,
  onMove,
  onDuplicate,
  onDelete,
}: Props) {
  const summaries = useViewSettingSummaries(view);
  const onUpdate = (patch: ViewPatch) => void api.update(view.ID, patch);

  return (
    <>
      <DrawerPageHeader
        title="View settings"
        description={`Settings for the ${view.Name} view.`}
        onBack={onBack}
        actions={
          <>
            <DrawerHeaderButton
              label="Duplicate view"
              icon={<CopyIcon />}
              onClick={onDuplicate}
            />
            {/* Confirms first (the drawer hands over to the dialog). */}
            <DrawerHeaderButton
              label="Delete view"
              icon={<TrashIcon />}
              disabled={api.views.length <= 1}
              onClick={onDelete}
            />
          </>
        }
      />
      <div
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2"
        data-vaul-no-drag
      >
        <ViewMenuHeader view={view} onUpdate={onUpdate} />

        <DrawerNavRow
          icon={<LayoutGridIcon className={icon} />}
          label="Layout"
          value={summaries.layout}
          onClick={() => onOpenSetting("layout")}
        />
        <DrawerNavRow
          icon={<GroupIcon className={icon} />}
          label="Group by"
          value={summaries.groupBy}
          onClick={() => onOpenSetting("groupBy")}
        />
        <DrawerNavRow
          icon={<ArrowUpDownIcon className={icon} />}
          label="Sort"
          value={summaries.sort}
          disabled={!summaries.sortEnabled}
          onClick={() => onOpenSetting("sort")}
        />
        <DrawerNavRow
          icon={<DatabaseIcon className={icon} />}
          label="Data source"
          value={summaries.source}
          onClick={() => onOpenSetting("filter")}
        />
        <DrawerNavRow
          icon={<FilterIcon className={icon} />}
          label="Saved filters"
          value={summaries.savedFilters}
          onClick={() => onOpenSetting("savedFilters")}
        />

        <Separator className="my-1" />
        <DrawerActionRow
          icon={<ArrowUpIcon />}
          label="Move up"
          disabled={isFirst}
          onClick={() => onMove(-1)}
        />
        <DrawerActionRow
          icon={<ArrowDownIcon />}
          label="Move down"
          disabled={isLast}
          onClick={() => onMove(1)}
        />
      </div>
    </>
  );
}
