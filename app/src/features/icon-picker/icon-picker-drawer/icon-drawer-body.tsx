import { useLayoutEffect, useRef, useState } from "react";
import { SearchIcon } from "lucide-react";
import { useIconSearch } from "@/features/icon-picker/hooks/useIconSearch";
import { IconGrid } from "@/features/icon-picker/icon-grid";

/** A cell's height and least width: 48px clears the 44px touch minimum with room for the gutter. */
const CELL = 48;

type Props = {
  value: string;
  onSelect: (iconName: string) => void;
};

/**
 * The picker's drawer page: search, then a grid of touch-sized icons with as
 * many columns as the screen fits. Search isn't focused on open, so the
 * keyboard doesn't cover the icons. From the field, arrows move over the grid
 * and Enter picks.
 */
export function IconDrawerBody({ value, onSelect }: Props) {
  const icons = useIconSearch(value, onSelect);
  const gridRef = useRef<HTMLDivElement>(null);
  // Null until measured, so the grid first lays out (and scrolls) at its real width.
  const [cols, setCols] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () =>
      setCols(Math.max(1, Math.floor(el.clientWidth / CELL)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pt-3 pb-2">
        <label className="flex h-12 items-center gap-2.5 rounded-lg border border-input bg-muted/40 px-3.5 text-muted-foreground focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
          <SearchIcon className="size-5 shrink-0" />
          <input
            type="search"
            value={icons.query}
            placeholder="Search icons…"
            aria-label="Search icons"
            enterKeyHint="go"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            onChange={(e) => icons.setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Typing must not reach app shortcuts; Escape goes on to the drawer.
              if (e.key !== "Escape") e.stopPropagation();
              if (cols) icons.handleKeyDown(e, cols);
            }}
          />
        </label>
      </div>
      <div ref={gridRef} className="mx-2 flex min-h-0 flex-1 flex-col">
        {icons.cache && cols && (
          <IconGrid
            touch
            cols={cols}
            cell={CELL}
            filtered={icons.filtered}
            map={icons.cache.map}
            value={value}
            activeIndex={icons.activeIndex}
            showCursor={icons.cursorMoved}
            onSelect={onSelect}
          />
        )}
      </div>
    </div>
  );
}
