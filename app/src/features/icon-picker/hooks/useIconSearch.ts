import { useEffect, useMemo, useState } from "react";
import {
  loadIcons,
  loadedIcons,
  type IconCache,
} from "@/features/icon-picker/icon-loader";

const indexOfIcon = (cache: IconCache | null, value: string) =>
  Math.max(cache?.names.indexOf(value) ?? 0, 0);

/**
 * An icon picker's search and keyboard cursor, shared by its popover and
 * drawer forms. Mount it with the picker's content, so each opening starts on
 * the current icon with an empty search.
 */
export function useIconSearch(
  value: string,
  onSelect: (iconName: string) => void,
) {
  const [cache, setCache] = useState(loadedIcons);
  const [query, setQueryState] = useState("");
  const [activeIndex, setActiveIndex] = useState(() =>
    indexOfIcon(cache, value),
  );
  // The cursor was moved (or a search set it), rather than resting on the current icon.
  const [cursorMoved, setCursorMoved] = useState(false);

  useEffect(() => {
    if (cache) return;
    let live = true;
    void loadIcons().then((c) => {
      if (!live) return;
      setCache(c);
      setActiveIndex(indexOfIcon(c, value));
    });
    return () => {
      live = false;
    };
  }, [cache, value]);

  const filtered = useMemo(() => {
    if (!cache) return [];
    const q = query.trim().toLowerCase();
    return q ? cache.names.filter((n) => n.includes(q)) : cache.names;
  }, [cache, query]);

  const setQuery = (q: string) => {
    setQueryState(q);
    setActiveIndex(0);
    setCursorMoved(q.trim() !== "");
  };

  /** Arrow keys move the cursor over a grid `cols` wide; Enter picks. */
  const handleKeyDown = (e: React.KeyboardEvent, cols: number) => {
    if (filtered.length === 0) return;
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: cols,
      ArrowUp: -cols,
    };
    if (e.key === "Enter") {
      e.preventDefault();
      onSelect(filtered[activeIndex]);
      return;
    }
    const step = steps[e.key];
    if (step === undefined) return;
    e.preventDefault();
    setActiveIndex(
      Math.min(Math.max(activeIndex + step, 0), filtered.length - 1),
    );
    setCursorMoved(true);
  };

  return {
    cache,
    query,
    setQuery,
    filtered,
    activeIndex,
    cursorMoved,
    handleKeyDown,
  };
}
