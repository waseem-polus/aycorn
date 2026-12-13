import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OptionCommandList } from "@/components/ui/option-command-list";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useViewPinnedFilters } from "@/features/views/hooks/useViewPinnedFilters";
import { PinnedFilterList } from "@/features/views/view-menu/saved-filters-flyout/pinned-filter-list";
import type { BoardView } from "@/features/views/view-types";

/**
 * The view menu's Saved filters flyout: which saved filters this view's bar
 * offers, in bar order. Add, remove and reorder (drag, or focus a grip and
 * Space, arrows, Space); every change saves at once. Works for any view's
 * menu, not just the active one, so it reads the shared filter list itself.
 */
export function SavedFiltersFlyout({ view }: { view: BoardView }) {
  const [adding, setAdding] = useState(false);
  const { savedFilters, pinned, ids, save } = useViewPinnedFilters(view);
  const candidates = savedFilters.filter((f) => !ids.includes(f.ID));

  return (
    <div className="flex flex-col gap-2 p-3">
      <PinnedFilterList pinned={pinned} onChange={save} />

      <Popover open={adding} onOpenChange={setAdding}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="self-start text-muted-foreground"
            disabled={candidates.length === 0}
          >
            <PlusIcon />
            {candidates.length > 0
              ? "Add saved filter"
              : savedFilters.length > 0
                ? "Every saved filter is here"
                : "No saved filters yet"}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-60 p-0">
          <OptionCommandList
            options={candidates.map((f) => ({ key: f.ID, label: f.Name }))}
            selected={[]}
            searchPlaceholder="Search filters…"
            onSelect={(key) => {
              save([...ids, Number(key)]);
              setAdding(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
