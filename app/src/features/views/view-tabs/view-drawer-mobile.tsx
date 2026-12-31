import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DrawerPageStack } from "@/features/drawer-pages/drawer-page-stack";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { useBoardToolbarRequester } from "@/features/views/board-toolbar/board-toolbar-requests";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import type { BoardViewsAPI } from "@/features/views/hooks/useBoardViews";
import { ViewIcon } from "@/features/views/view-icon";
import type { Flyout } from "@/features/views/view-menu/view-menu-body";
import { ViewSettingPage } from "@/features/views/view-tabs/view-drawer-mobile/view-setting-page";
import { ViewSettingsPage } from "@/features/views/view-tabs/view-drawer-mobile/view-settings-page";
import { ViewsPage } from "@/features/views/view-tabs/view-drawer-mobile/views-page";

/** Where the drawer is: the view list, a view's settings, or one of its settings. */
export type ViewDrawerPage =
  | { kind: "views" }
  | { kind: "settings"; viewId: number }
  | { kind: "setting"; viewId: number; setting: Flyout };

type Props = {
  api: BoardViewsAPI;
  selectedId: number | null;
  onSelect: (id: number) => void;
  sources: ConditionOptionSources;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  page: ViewDrawerPage;
  onPageChange: (page: ViewDrawerPage) => void;
  /** Creates a view and shows its settings. */
  onAdd: () => void;
  onMove: (viewId: number, delta: -1 | 1) => void;
  onDuplicate: (viewId: number) => void;
  onDelete: (viewId: number) => void;
};

const parentOf = (page: ViewDrawerPage): ViewDrawerPage | null =>
  page.kind === "setting"
    ? { kind: "settings", viewId: page.viewId }
    : page.kind === "settings"
      ? { kind: "views" }
      : null;

/**
 * The view switcher on mobile: the current view as a button that opens a
 * bottom drawer. The drawer is paged instead of nesting flyouts — the view
 * list (New view at the top, a settings button on each view), then that
 * view's settings, then one setting's editor. Escape goes back a page, then closes.
 */
export function ViewDrawerMobile({
  api,
  selectedId,
  onSelect,
  sources,
  open,
  onOpenChange,
  page,
  onPageChange,
  onAdd,
  onMove,
  onDuplicate,
  onDelete,
}: Props) {
  const { views } = api;
  const selected = views.find((v) => v.ID === selectedId);
  // The view whose settings are open; gone (e.g. deleted) falls back to the list.
  const pageViewId = page.kind === "views" ? null : page.viewId;
  const pageView = views.find((v) => v.ID === pageViewId);
  const index = views.findIndex((v) => v.ID === pageViewId);
  const parent = parentOf(page);
  const onList = page.kind === "views" || !pageView;
  const pageKey = onList
    ? "views"
    : page.kind === "setting"
      ? `setting:${pageView.ID}:${page.setting}`
      : `settings:${pageView.ID}`;
  const depth = onList ? 0 : page.kind === "settings" ? 1 : 2;
  const back = parent ? () => onPageChange(parent) : undefined;

  const requestToolbarAction = useBoardToolbarRequester();

  /**
   * A new saved filter is edited in the saved filters drawer, which works on
   * the shown view: switch to this one, close, and have that drawer create
   * the filter and open its editor.
   */
  const createSavedFilter = (viewId: number) => {
    if (viewId !== selectedId) onSelect(viewId);
    onOpenChange(false);
    // Pinned by ID: the switch may not have reached the bar yet.
    requestToolbarAction("createSavedFilter", viewId);
  };

  const openDrawer = () => {
    onPageChange({ kind: "views" });
    onOpenChange(true);
  };

  return (
    <>
      <Button
        variant="outline"
        className="max-w-[min(14rem,100%)] justify-between gap-2"
        aria-haspopup="dialog"
        onClick={openDrawer}
      >
        {selected && <ViewIcon view={selected} />}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="truncate">{selected?.Name ?? "Views"}</span>
          </TooltipTrigger>
          {selected?.Name && <TooltipContent>{selected.Name}</TooltipContent>}
        </Tooltip>
        <ChevronDownIcon className="text-muted-foreground" />
      </Button>

      <ExpandableDrawer
        open={open}
        onOpenChange={onOpenChange}
        onEscapeKeyDown={(e) => {
          if (!back) return;
          e.preventDefault();
          back();
        }}
      >
        <DrawerPageStack pageKey={pageKey} depth={depth}>
          {onList ? (
            <ViewsPage
              views={views}
              selectedId={selectedId}
              onSelect={(id) => {
                onSelect(id);
                onOpenChange(false);
              }}
              onAdd={onAdd}
              onOpenSettings={(viewId) =>
                onPageChange({ kind: "settings", viewId })
              }
            />
          ) : page.kind === "settings" ? (
            <ViewSettingsPage
              // Remount per view so the name field starts from its own name.
              key={pageView.ID}
              view={pageView}
              api={api}
              isFirst={index === 0}
              isLast={index === views.length - 1}
              onBack={() => onPageChange({ kind: "views" })}
              onOpenSetting={(setting) =>
                onPageChange({ kind: "setting", viewId: pageView.ID, setting })
              }
              onMove={(delta) => onMove(pageView.ID, delta)}
              onDuplicate={() => onDuplicate(pageView.ID)}
              onDelete={() => onDelete(pageView.ID)}
            />
          ) : (
            <ViewSettingPage
              view={pageView}
              api={api}
              sources={sources}
              setting={page.setting}
              onBack={() =>
                onPageChange({ kind: "settings", viewId: pageView.ID })
              }
              onCreateSavedFilter={() => createSavedFilter(pageView.ID)}
            />
          )}
        </DrawerPageStack>
      </ExpandableDrawer>
    </>
  );
}
