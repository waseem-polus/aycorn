import { Search } from "lucide-react";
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

/** The projects page's controls, on one row at every width. */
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
  return (
    <div
      className={cn(
        "flex items-center gap-2",
        isMobile && TOOLBAR_TOUCH_SIZING,
      )}
    >
      <InputGroup className="flex-1">
        <InputGroupInput
          placeholder={isMobile ? "Filter…" : "Filter Projects..."}
          aria-label="Filter projects"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        {/* No room on a phone, where each category shows its own count. */}
        {!isMobile && (
          <InputGroupAddon align="inline-end">
            {count} project{count !== 1 ? "s" : ""}
          </InputGroupAddon>
        )}
      </InputGroup>

      <ArchiveFilterSelect
        value={archiveFilter}
        onChange={onArchiveFilterChange}
      />
      <NewButton
        onCreateFolder={onCreateFolder}
        creatingFolder={creatingFolder}
      />
    </div>
  );
}
