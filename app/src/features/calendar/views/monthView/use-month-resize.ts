import {
  addDays,
  differenceInCalendarDays,
  parseISO,
  startOfDay,
} from "date-fns";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useTaskMutation } from "@/queries/useTaskMutation";
import type { ChecklistTask } from "@/types/types";
import { toApiDate } from "@/utils/date";

export type ResizeEdge = "start" | "end";

/** A range being stretched: what the grid shows until it's saved. */
export type Resizing = {
  task: ChecklistTask;
  edge: ResizeEdge;
  start: Date;
  end: Date;
  /** Where the pointer is; null once the edge has been let go. */
  pointer: { x: number; y: number } | null;
};

export type MonthResize = {
  resizing: Resizing | null;
  startResize: (
    task: ChecklistTask,
    edge: ResizeEdge,
    pointer: { x: number; y: number },
  ) => void;
};

/** How close to the grid's top or bottom the pointer starts scrolling it. */
const SCROLL_ZONE = 48;
const SCROLL_STEP = 8;
/** Vertical movement that counts as heading for an edge. */
const SCROLL_SLACK = 16;

const plannedRange = (task: ChecklistTask) => {
  const start = parseISO(task.TimePlannedStart ?? task.TimeCreated);
  const end = task.TimePlannedEnd ? parseISO(task.TimePlannedEnd) : start;
  return { start, end };
};

/**
 * Moves one end of the task to `day`, keeping its time of day. An edge can't
 * cross the other one, so a task never gets shorter than a day.
 */
const resizedRange = (task: ChecklistTask, edge: ResizeEdge, day: Date) => {
  const { start, end } = plannedRange(task);
  const moved = edge === "start" ? start : end;
  const fixed = edge === "start" ? end : start;
  const crossed =
    edge === "start"
      ? differenceInCalendarDays(day, fixed) > 0
      : differenceInCalendarDays(day, fixed) < 0;
  const next = addDays(
    moved,
    differenceInCalendarDays(crossed ? fixed : day, moved),
  );
  if (edge === "start") return { start: next > end ? end : next, end };
  return { start, end: next < start ? start : next };
};

/** The day whose cell is at the pointer, clamped to the grid's sides. */
const dayAt = (grid: Element, x: number, y: number) => {
  const box = grid.getBoundingClientRect();
  const clampedX = Math.min(Math.max(x, box.left + 1), box.right - 1);
  const cell = [...grid.querySelectorAll<HTMLElement>("[data-month-day]")].find(
    (el) => {
      const r = el.getBoundingClientRect();
      return (
        clampedX >= r.left &&
        clampedX < r.right + 1 &&
        y >= r.top &&
        y < r.bottom + 1
      );
    },
  );
  return cell ? parseISO(cell.dataset.monthDay!) : null;
};

/**
 * Dragging a card's side edge to change how many days it covers. Unlike a
 * reschedule (a native drag of the whole card), the card stays put and
 * stretches as the pointer moves.
 */
export function useMonthResize(
  gridRef: React.RefObject<HTMLElement | null>,
): MonthResize {
  const { projectId } = useCalendarHost();
  const { update } = useTaskMutation(projectId);
  const [resizing, setResizing] = useState<Resizing | null>(null);
  const stopRef = useRef<() => void>(() => {});

  const cancelRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  useHotkey("Escape", () => cancelRef.current(), {
    enabled: !!resizing?.pointer,
  });

  const save = useCallback(
    (next: Resizing) => {
      const original = plannedRange(next.task);
      if (+next.start === +original.start && +next.end === +original.end) {
        setResizing(null);
        return;
      }
      // The preview stays up until the saved dates have reached the grid.
      setResizing({ ...next, pointer: null });
      update.mutate(
        {
          ...next.task,
          TimePlannedStart: toApiDate(next.start),
          TimePlannedEnd: toApiDate(next.end),
        },
        { onSettled: () => setResizing(null) },
      );
    },
    [update],
  );

  const startResize = useCallback<MonthResize["startResize"]>(
    (task, edge, pointer) => {
      stopRef.current();
      let current: Resizing = { task, edge, pointer, ...plannedRange(task) };
      let frame = 0;
      setResizing(current);
      document.body.style.cursor = "ew-resize";

      const follow = (x: number, y: number) => {
        const grid = gridRef.current;
        const day = grid && dayAt(grid, x, y);
        const range = day ? resizedRange(task, edge, startOfDay(day)) : current;
        if (
          +range.start === +current.start &&
          +range.end === +current.end &&
          x === current.pointer?.x &&
          y === current.pointer?.y
        )
          return;
        current = {
          task,
          edge,
          start: range.start,
          end: range.end,
          pointer: { x, y },
        };
        setResizing(current);
      };

      // The range can run past the visible weeks, so the grid follows.
      const autoScroll = () => {
        const grid = gridRef.current;
        const at = current.pointer;
        if (grid && at) {
          const box = grid.getBoundingClientRect();
          // Only once the pointer has headed that way: a card grabbed near
          // the edge shouldn't set the grid moving on its own.
          const travel = at.y - pointer.y;
          if (travel > SCROLL_SLACK && at.y > box.bottom - SCROLL_ZONE)
            grid.scrollTop += SCROLL_STEP;
          if (travel < -SCROLL_SLACK && at.y < box.top + SCROLL_ZONE)
            grid.scrollTop -= SCROLL_STEP;
          follow(at.x, at.y);
        }
        frame = requestAnimationFrame(autoScroll);
      };
      frame = requestAnimationFrame(autoScroll);

      const onMove = (e: PointerEvent) => follow(e.clientX, e.clientY);
      const onUp = (e: PointerEvent) => {
        follow(e.clientX, e.clientY);
        stop();
        // Letting go isn't a click on whatever is underneath.
        const swallow = (click: MouseEvent) => {
          click.stopPropagation();
          click.preventDefault();
        };
        window.addEventListener("click", swallow, true);
        setTimeout(() => window.removeEventListener("click", swallow, true));
        save(current);
      };
      const cancel = () => {
        stop();
        setResizing(null);
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        document.body.style.cursor = "";
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", cancel);
        window.removeEventListener("blur", cancel);
        stopRef.current = () => {};
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", cancel);
      window.addEventListener("blur", cancel);
      stopRef.current = stop;
      cancelRef.current = cancel;
    },
    [gridRef, save],
  );

  return { resizing, startResize };
}
