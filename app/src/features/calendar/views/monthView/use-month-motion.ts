import { format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import type { CalendarDateField } from "@/features/calendar/date-field";
import {
  getTaskEndDate,
  getTaskStartDate,
} from "@/features/calendar/interfaces";
import type { ChecklistTask } from "@/types/types";

export type MonthMotion = {
  /** Changes whenever any card on the grid could have moved. */
  layoutKey: string;
  /** Tasks already on the grid, whose cards glide instead of fading in. */
  known: Set<number>;
  /** Tasks just moved to other days, to be highlighted. */
  arrived: Set<number>;
};

const HIGHLIGHT_MS = 1500;
const OPEN_DRAWER = '[data-slot="drawer-overlay"][data-state="open"]';

const day = (iso: string) => format(parseISO(iso), "yyyy-MM-dd");

/**
 * Watches the month grid for tasks changing days, however they were moved:
 * dragged, rescheduled in bulk or given a new date in the task editor.
 */
export function useMonthMotion(
  events: ChecklistTask[],
  positions: Record<string, number>,
  dateField: CalendarDateField,
  /** Which grid is shown; moving between grids isn't a task moving. */
  gridKey: string,
  /** Holds still while a range is being previewed; nothing has moved yet. */
  frozen: boolean,
): MonthMotion {
  const days = new Map(
    events.map((e) => [
      e.ID,
      `${day(getTaskStartDate(e, dateField))}/${day(getTaskEndDate(e, dateField))}`,
    ]),
  );
  const layoutKey = [...days]
    .map(([id, span]) => `${id}:${span}:${positions[id]}`)
    .join();

  const [seen, setSeen] = useState({
    gridKey,
    layoutKey,
    days,
    known: new Set<number>(),
  });
  const [moved, setMoved] = useState(() => new Set<number>());
  const [arrived, setArrived] = useState(() => new Set<number>());

  // Adjusted during render, so a moved card knows not to fade in as it mounts.
  if (!frozen && (seen.gridKey !== gridKey || seen.layoutKey !== layoutKey)) {
    const sameGrid = seen.gridKey === gridKey;
    setSeen({
      gridKey,
      layoutKey,
      days,
      known: new Set(sameGrid ? seen.days.keys() : []),
    });
    const changed = [...days].filter(
      ([id, span]) => seen.days.has(id) && seen.days.get(id) !== span,
    );
    if (!sameGrid) setMoved(new Set());
    else if (changed.length > 0) setMoved(new Set(changed.map(([id]) => id)));
  }

  // A date picked in the task drawer moves the card behind it, so the highlight
  // waits until the drawer is out of the way.
  useEffect(() => {
    if (moved.size === 0) return;
    const interval = window.setInterval(() => {
      if (document.querySelector(OPEN_DRAWER)) return;
      setArrived(moved);
      setMoved(new Set());
    }, 100);
    return () => window.clearInterval(interval);
  }, [moved]);

  useEffect(() => {
    if (arrived.size === 0) return;
    const timeout = window.setTimeout(
      () => setArrived(new Set()),
      HIGHLIGHT_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [arrived]);

  if (frozen) {
    return {
      layoutKey: seen.layoutKey,
      known: new Set(seen.days.keys()),
      arrived,
    };
  }

  return { layoutKey, known: seen.known, arrived };
}
