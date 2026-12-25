import { useState } from "react";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { useBoardToolbarRequest } from "@/features/views/board-toolbar/board-toolbar-requests";
import type { Hotkey } from "@tanstack/hotkeys";
import { SavePlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AdhocFilterDrawer } from "@/features/saved-filters/adhoc-filter/adhoc-filter-popover/adhoc-filter-drawer";
import { FilterButton } from "@/features/saved-filters/adhoc-filter/adhoc-filter-popover/filter-button";
import type { BoardFilterAPI } from "@/features/saved-filters/hooks/useBoardFilter";
import { SaveFilterPopover } from "@/features/saved-filters/save-filter-popover";
import { ConditionBuilder } from "@/features/task-filters/conditions/condition-builder";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { PropertyList } from "@/features/task-filters/conditions/condition-builder/property-list";
import { useConditionTree } from "@/features/task-filters/conditions/hooks/useConditionTree";
import { useLinkConditionData } from "@/features/task-filters/conditions/hooks/useLinkConditionData";
import { useIsMobile } from "@/hooks/useMobile";

/** Opens the Filter popover. Also drives the button's tooltip hint. */
export const adhocFilterHotkey = "Alt+F" as Hotkey;

type Props = {
  api: BoardFilterAPI;
  sources: ConditionOptionSources;
};

/**
 * The toolbar's Filter button: opens the condition builder on the view's
 * unsaved ad hoc tree, so filtering needs no name and nothing saved. Edits
 * apply live; "Save" promotes the tree to a pinned saved filter.
 *
 * Opened with no conditions it's just the property list; picking one adds
 * the first condition and the full editor takes over. Clearing every
 * condition keeps the editor (with its empty message) until it closes.
 *
 * On mobile it's a drawer instead (`AdhocFilterDrawer`), opened on a new
 * condition's property picker when there's nothing to edit.
 */
export function AdhocFilterPopover({ api, sources }: Props) {
  const adhoc = api.adhocConditions;
  const tree = useConditionTree(adhoc.tree, adhoc.update);
  const [open, setOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  // Opened with nothing to edit: show only the property list.
  const [bare, setBare] = useState(false);
  const { linkTypes } = useLinkConditionData();
  const format = useFormatForDisplay();
  const isMobile = useIsMobile();

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) setBare(tree.root.children.length === 0);
    // Don't leave an untouched blank row behind.
    if (!next && tree.completeCount === 0) adhoc.clear();
  };

  // Alt+F and the command palette, via the board toolbar.
  useBoardToolbarRequest("filter", () => changeOpen(!open));

  const saveAsFilter = async (name: string) => {
    await api.saveAdhocConditionsAsSavedFilter(name);
    setOpen(false);
  };

  if (isMobile) {
    return (
      <>
        <FilterButton
          count={adhoc.count}
          className="shrink-0"
          aria-haspopup="dialog"
          onClick={() => {
            changeOpen(true);
            // Nothing to edit yet: start a condition, whose property
            // picker opens over the drawer (the popover's bare list).
            if (tree.root.children.length === 0)
              tree.addCondition(tree.root.id);
          }}
        />
        <AdhocFilterDrawer
          open={open}
          onOpenChange={changeOpen}
          tree={tree}
          sources={sources}
          onSave={saveAsFilter}
        />
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverAnchor asChild>
        <div className="shrink-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <FilterButton count={adhoc.count} />
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-3">
              Filter tasks
              <Kbd>{format(adhocFilterHotkey)}</Kbd>
            </TooltipContent>
          </Tooltip>
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        className={
          bare
            ? "w-60 p-0"
            : "flex w-[36rem] max-w-[calc(100vw-2rem)] max-h-[70vh] flex-col gap-4 overflow-y-auto"
        }
        // Clicking a toast (e.g. Undo after clearing conditions) isn't a
        // click away from the editor.
        onInteractOutside={(e) => {
          if ((e.target as Element | null)?.closest("[data-sonner-toaster]")) {
            e.preventDefault();
          }
        }}
        // The bare property list takes focus so you can type to search; the
        // full editor leaves it where it was.
        onOpenAutoFocus={(e) => {
          if (!bare) e.preventDefault();
        }}
      >
        {bare ? (
          <PropertyList
            sources={sources}
            linkTypes={linkTypes}
            onSelect={(property) => {
              // The new condition opens its operator picker next.
              tree.addCondition(tree.root.id, property);
              setBare(false);
            }}
          />
        ) : (
          <ConditionBuilder
            tree={tree}
            sources={sources}
            headerActions={
              <SaveFilterPopover
                open={saveOpen}
                onOpenChange={setSaveOpen}
                onSave={saveAsFilter}
                align="end"
                trigger={
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-7"
                    disabled={adhoc.count === 0}
                  >
                    <SavePlusIcon />
                    Save
                  </Button>
                }
              />
            }
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
