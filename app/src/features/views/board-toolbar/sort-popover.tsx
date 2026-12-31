import { useState } from "react";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import type { Hotkey } from "@tanstack/hotkeys";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { useBoardToolbarRequest } from "@/features/views/board-toolbar/board-toolbar-requests";
import { SortButton } from "@/features/views/board-toolbar/sort-popover/sort-button";
import type { BoardViewsAPI } from "@/features/views/hooks/useBoardViews";
import { SortEditor } from "@/features/views/sort/sort-editor";
import { SortSettingPage } from "@/features/views/view-tabs/view-drawer-mobile/sort-setting-page";
import { sortApplies } from "@/features/views/view-sorts";
import type { BoardView, SortRule } from "@/features/views/view-types";
import { useIsMobile } from "@/hooks/useMobile";

/** Opens the Sort popover. Also drives the button's tooltip hint. */
export const sortHotkey = "Alt+S" as Hotkey;

type Props = {
  api: BoardViewsAPI;
  view: BoardView | null;
};

/**
 * The toolbar's Sort button: edits the shown view's saved sort — the same
 * rules as the view menu's Sort row. Calendars order by time, so it's
 * disabled there (except the phone's month view, see `sortApplies`). On mobile it opens a drawer with the view drawer's Sort
 * page instead of a popover.
 */
export function SortPopover({ api, view }: Props) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const format = useFormatForDisplay();
  const enabled = view !== null && sortApplies(view.Type, isMobile);
  const rules = view?.Sort ?? [];
  const active = enabled && rules.length > 0;
  const onChange = (sort: SortRule[]) =>
    view && void api.update(view.ID, { sort });

  // Alt+S and the command palette, via the board toolbar.
  useBoardToolbarRequest("sort", () => {
    if (enabled) setOpen((o) => !o);
  });

  if (isMobile) {
    return (
      <>
        <SortButton
          rules={rules}
          active={active}
          disabled={!enabled}
          className="shrink-0"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        />
        <ExpandableDrawer open={open && enabled} onOpenChange={setOpen}>
          {view && (
            <SortSettingPage
              view={view}
              board={api.board}
              onChange={onChange}
            />
          )}
        </ExpandableDrawer>
      </>
    );
  }

  return (
    <Popover open={open && enabled} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          {/* A wrapper keeps the tooltip working while the button is disabled. */}
          <span className="shrink-0">
            <PopoverTrigger asChild>
              <SortButton rules={rules} active={active} disabled={!enabled} />
            </PopoverTrigger>
          </span>
        </TooltipTrigger>
        <TooltipContent className="flex items-center gap-3">
          {enabled ? (
            <>
              Sort tasks
              <Kbd>{format(sortHotkey)}</Kbd>
            </>
          ) : (
            "Calendars are ordered by time"
          )}
        </TooltipContent>
      </Tooltip>

      {view && (
        // SortEditor sizes itself: a bare property list when empty, the rule editor otherwise.
        <PopoverContent align="start" className="w-auto p-0">
          <SortEditor view={view} board={api.board} onChange={onChange} />
        </PopoverContent>
      )}
    </Popover>
  );
}
