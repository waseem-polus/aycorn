import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useIconSearch } from "@/features/icon-picker/hooks/useIconSearch";
import { COLS, IconGrid } from "@/features/icon-picker/icon-grid";

type Props = {
  value: string;
  onSelect: (iconName: string) => void;
  headerSlot?: ReactNode;
};

/** The desktop picker's content: search (focused), then the icon grid. */
export function IconPopoverBody({ value, onSelect, headerSlot }: Props) {
  const icons = useIconSearch(value, onSelect);

  return (
    <div onKeyDown={(e) => icons.handleKeyDown(e, COLS)}>
      <div className="flex items-center gap-2 mb-2">
        <Input
          autoFocus
          placeholder="Search icons…"
          value={icons.query}
          onChange={(e) => icons.setQuery(e.target.value)}
          className="flex-1"
        />
        {headerSlot}
      </div>
      {icons.cache ? (
        <IconGrid
          filtered={icons.filtered}
          map={icons.cache.map}
          value={value}
          activeIndex={icons.activeIndex}
          onSelect={onSelect}
        />
      ) : (
        <div className="grid h-[280px] grid-cols-8 content-start gap-0.5">
          {Array.from({ length: 64 }).map((_, i) => (
            <Skeleton key={i} className="size-9 rounded-md" />
          ))}
        </div>
      )}
    </div>
  );
}
