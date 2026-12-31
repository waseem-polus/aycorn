import { useEffect, useEffectEvent, type RefObject } from "react";
import { animate, useMotionValue } from "framer-motion";

/** Travel before a touch counts as a drag in one direction. */
const SLOP = 6;
/** Speed (px/ms) past which a release folds or unfolds whatever the distance. */
const FLICK = 0.3;
/** Sideways travel that changes the month or week. */
const SWIPE = 50;
const SPRING = { type: "spring", bounce: 0, duration: 0.3 } as const;

type Options = {
  rootRef: RefObject<HTMLElement | null>;
  /** The day list's scroll container. */
  listRef: RefObject<HTMLElement | null>;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Pixels of finger travel between the week and the whole month. */
  range: number;
  /** -1 for the previous month or week, 1 for the next. */
  onSwipe: (direction: -1 | 1) => void;
};

type Gesture = {
  mode: "pending" | "fold" | "swipe" | "none";
  x: number;
  y: number;
  progress: number;
  scrollTop: number;
  inList: boolean;
  onGrid: boolean;
  last: { y: number; time: number };
  velocity: number;
};

/**
 * The phone month's touch gestures. Dragging up folds the month to a week
 * before the task list scrolls; pulling down from the top of the list unfolds
 * it. Dragging the grid sideways changes the month or week.
 *
 * Returns motion values, so following the finger doesn't re-render: `progress`
 * (0 is a week, 1 the month) and `x`, the grid's sideways offset.
 */
export function useMonthGestures({
  rootRef,
  listRef,
  open,
  setOpen,
  range,
  onSwipe,
}: Options) {
  const progress = useMotionValue(open ? 1 : 0);
  const x = useMotionValue(0);

  // Follows `open` when the handle or Back changes it.
  useEffect(() => {
    const controls = animate(progress, open ? 1 : 0, SPRING);
    return () => controls.stop();
  }, [open, progress]);

  const settle = useEffectEvent((next: boolean) => {
    setOpen(next);
    animate(progress, next ? 1 : 0, SPRING);
  });
  const swipe = useEffectEvent(onSwipe);
  const travel = useEffectEvent(() => range);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let gesture: Gesture | null = null;

    const start = (e: TouchEvent) => {
      if (e.touches.length > 1) return end();
      const { clientX, clientY } = e.touches[0];
      const target = e.target as Element;
      progress.stop();
      gesture = {
        mode: "pending",
        x: clientX,
        y: clientY,
        progress: progress.get(),
        scrollTop: listRef.current?.scrollTop ?? 0,
        inList: !!listRef.current?.contains(target),
        onGrid: !!target.closest("[data-month-swipe]"),
        last: { y: clientY, time: e.timeStamp },
        velocity: 0,
      };
    };

    const move = (e: TouchEvent) => {
      if (!gesture || gesture.mode === "none") return;
      const { clientX, clientY } = e.touches[0];
      const dx = clientX - gesture.x;
      const dy = clientY - gesture.y;

      if (gesture.mode === "pending") {
        const vertical = Math.abs(dy) >= Math.abs(dx);
        const folds =
          vertical &&
          e.cancelable &&
          ((dy < 0 && gesture.progress > 0) ||
            (dy > 0 &&
              gesture.progress < 1 &&
              (!gesture.inList || gesture.scrollTop <= 0)));
        // Claimed from the first move, or the list starts scrolling and the
        // browser won't give the touch back.
        if (folds) e.preventDefault();
        if (Math.hypot(dx, dy) < SLOP) return;
        gesture.mode = folds
          ? "fold"
          : !vertical && gesture.onGrid
            ? "swipe"
            : "none";
        if (gesture.mode === "none") return;
      }

      if (e.cancelable) e.preventDefault();
      if (gesture.mode === "swipe") {
        x.set(dx);
        return;
      }

      const elapsed = e.timeStamp - gesture.last.time;
      if (elapsed > 0) {
        gesture.velocity = (clientY - gesture.last.y) / elapsed;
        gesture.last = { y: clientY, time: e.timeStamp };
      }
      const next = gesture.progress + dy / travel();
      progress.set(Math.min(1, Math.max(0, next)));
      // Travel left over once the month is folded scrolls the list.
      if (gesture.inList && listRef.current) {
        listRef.current.scrollTop =
          gesture.scrollTop + Math.max(0, -next * travel());
      }
    };

    const end = (e?: TouchEvent) => {
      if (!gesture) return;
      const { mode, velocity, last } = gesture;
      const dx =
        e?.changedTouches[0] && e.changedTouches[0].clientX - gesture.x;
      gesture = null;

      if (mode === "swipe") {
        if (e?.type === "touchend" && dx && Math.abs(dx) >= SWIPE) {
          const direction = dx < 0 ? 1 : -1;
          swipe(direction);
          // The new days come in from the side they were pulled from.
          x.set(direction * SWIPE);
        }
        animate(x, 0, SPRING);
        return;
      }
      // A touch that caught the fold mid-animation still has to land it.
      const value = progress.get();
      if (mode !== "fold" && (value === 0 || value === 1)) return;
      const flicked =
        !!e && e.timeStamp - last.time < 100 && Math.abs(velocity) > FLICK;
      settle(flicked ? velocity > 0 : value > 0.5);
    };

    root.addEventListener("touchstart", start, { passive: true });
    root.addEventListener("touchmove", move, { passive: false });
    root.addEventListener("touchend", end);
    root.addEventListener("touchcancel", end);
    return () => {
      root.removeEventListener("touchstart", start);
      root.removeEventListener("touchmove", move);
      root.removeEventListener("touchend", end);
      root.removeEventListener("touchcancel", end);
    };
  }, [rootRef, listRef, progress, x]);

  return { progress, x };
}
