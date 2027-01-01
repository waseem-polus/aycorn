import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { TOOLBAR_TOUCH_SIZING } from "@/features/drawer-pages/drawer-sizes";
import {
  ArchiveFilterSelect,
  type ArchiveFilter,
} from "@/features/projects/projects-page/archive-filter-select";
import { NewButton } from "@/features/projects/projects-page/new-button";
import { BoardSearch } from "@/features/views/board-toolbar/board-search";
import { CollapsibleToolbarRow } from "@/features/views/board-toolbar/collapsible-toolbar-row";
import { useCollapsibleSearch } from "@/features/views/board-toolbar/use-collapsible-search";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";

type Props = {
  search: string;
  onSearchChange: (search: string) => void;
  /** Projects shown, after the search. */
  count: number;
  archiveFilter: ArchiveFilter;
  onArchiveFilterChange: (filter: ArchiveFilter) => void;
  onCreateFolder: () => void;
  creatingFolder: boolean;
};

/**
 * The projects page's controls. Desktop: one row, search first. A phone lays
 * them out like the boards' toolbar: Open/Archived on the left; the search
 * button and New on the right, then the search field while it's open.
 */
export function ProjectsToolbar({
  search,
  onSearchChange,
  count,
  archiveFilter,
  onArchiveFilterChange,
  onCreateFolder,
  creatingFolder,
}: Props) {
  const isMobile = useIsMobile();
  const {
    shown: searchShown,
    inputRef: searchRef,
    open: openSearch,
    close: closeSearch,
    cancelCollapse,
    collapseSoon,
  } = useCollapsibleSearch(search, onSearchChange);

  const archiveSelect = (
    <ArchiveFilterSelect
      value={archiveFilter}
      onChange={onArchiveFilterChange}
    />
  );
  const newButton = (
    <NewButton
      onCreateFolder={onCreateFolder}
      creatingFolder={creatingFolder}
    />
  );

  if (isMobile) {
    return (
      <div className={cn("flex min-w-0 flex-col gap-2", TOOLBAR_TOUCH_SIZING)}>
        <div className="flex items-center justify-between gap-2">
          {archiveSelect}
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="aria-expanded:bg-accent"
              aria-label="Search projects"
              aria-expanded={searchShown}
              onClick={openSearch}
            >
              <Search />
            </Button>
            {newButton}
          </div>
        </div>
        <CollapsibleToolbarRow shown={searchShown}>
          <BoardSearch
            ref={searchRef}
            value={search}
            onChange={onSearchChange}
            placeholder="Filter projects…"
            count={count}
            noun="project"
            onFocus={cancelCollapse}
            onBlur={collapseSoon}
            onClose={closeSearch}
          />
        </CollapsibleToolbarRow>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <InputGroup className="flex-1">
        <InputGroupInput
          placeholder="Filter Projects..."
          aria-label="Filter projects"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          {count} project{count !== 1 ? "s" : ""}
        </InputGroupAddon>
      </InputGroup>
      {archiveSelect}
      {newButton}
    </div>
  );
}
