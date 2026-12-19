import { useLayoutEffect, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const COLS = 8;
const CELL = 36; // icon button size (size-9)
const GAP = 1; // gutter so the keyboard selection ring isn't clipped

export function IconGrid({
  filtered,
  map,
  value,
  activeIndex,
  onSelect,
  cols = COLS,
  cell = CELL,
  touch = false,
  showCursor = true,
}: {
  filtered: string[];
  map: Map<string, LucideIcon>;
  value: string;
  activeIndex: number;
  onSelect: (iconName: string) => void;
  cols?: number;
  /** A row's height (and a cell's, which is square unless `touch`). */
  cell?: number;
  /**
   * For a drawer page: fills its container, cells stretch to share the width,
   * and there's no footer naming the hovered icon.
   */
  touch?: boolean;
  /** Rings the active icon. */
  showCursor?: boolean;
}) {
  const row = cell + GAP; // row pitch the virtualizer measures by
  const parentRef = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const rowCount = Math.ceil(filtered.length / cols);
  // Center the active row in the 280px viewport (a drawer's is taller: above its middle).
  const activeOffset = Math.max(0, Math.floor(activeIndex / cols) * row - 122);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => row,
    overscan: 4,
    // Keep react-virtual's internal offset aligned with the DOM scrollTop we
    // set on mount below — otherwise it renders one region while the scrollbar
    // sits elsewhere.
    initialOffset: activeOffset,
  });

  // On open, set the real scrollTop directly (deterministic, no measurement
  // race). Afterwards, follow keyboard navigation via scrollToIndex.
  useLayoutEffect(() => {
    if (!didInit.current) {
      didInit.current = true;
      if (parentRef.current) parentRef.current.scrollTop = activeOffset;
      return;
    }
    if (activeIndex >= 0 && activeIndex < filtered.length) {
      rowVirtualizer.scrollToIndex(Math.floor(activeIndex / cols));
    }
  }, [activeIndex, cols, filtered.length, activeOffset, rowVirtualizer]);

  if (filtered.length === 0) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        No icons found
      </div>
    );
  }

  const footerLabel =
    hovered ??
    (activeIndex >= 0 && activeIndex < filtered.length
      ? filtered[activeIndex]
      : "");

  return (
    <div className={cn(touch && "flex min-h-0 flex-1 flex-col")}>
      <div
        ref={parentRef}
        data-vaul-no-drag={touch ? "" : undefined}
        className={cn(
          "overflow-auto",
          touch
            ? "min-h-0 flex-1 pt-1 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            : "h-[280px] p-1",
        )}
        onMouseLeave={() => setHovered(null)}
      >
        <div
          style={{
            height: rowVirtualizer.getTotalSize(),
            position: "relative",
          }}
          className="w-full"
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const start = virtualRow.index * cols;
            return (
              <div
                key={virtualRow.key}
                className={cn(
                  "absolute left-0 top-0 w-full gap-px",
                  touch ? "grid" : "flex",
                )}
                style={{
                  height: row,
                  gridTemplateColumns: touch
                    ? `repeat(${cols}, minmax(0, 1fr))`
                    : undefined,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {filtered.slice(start, start + cols).map((name, i) => {
                  const index = start + i;
                  const Icon = map.get(name);
                  if (!Icon) return null;
                  const selected = name === value;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-label={name}
                      aria-current={selected || undefined}
                      onClick={() => onSelect(name)}
                      onMouseEnter={() => setHovered(name)}
                      className={cn(
                        "flex items-center justify-center rounded-md",
                        touch && selected
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-accent",
                        touch ? "h-12 w-full" : "size-9",
                        !touch && selected && "bg-accent",
                        active && showCursor && "ring-2 ring-ring",
                        // The edge columns touch the scroll area's clip.
                        touch && "ring-inset",
                      )}
                    >
                      <Icon className={touch ? "size-5" : "size-4"} />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      {!touch && (
        <div className="mt-1 h-6 truncate border-t px-1 pt-1.5 text-xs text-muted-foreground">
          {footerLabel || " "}
        </div>
      )}
    </div>
  );
}
