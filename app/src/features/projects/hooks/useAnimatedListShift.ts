import { useRef } from "react";
import { useReducedMotion } from "framer-motion";

const TIMING: KeyframeAnimationOptions = { duration: 250, easing: "ease" };
const SECTION = "[data-folder-section]";
const CARD = "[data-project-card]";

const tops = (root: HTMLElement) =>
  new Map(
    [...root.querySelectorAll<HTMLElement>(`${SECTION}, ${CARD}`)].map((el) => {
      const { left, top } = el.getBoundingClientRect();
      return [el, { left, top }] as const;
    }),
  );

/**
 * Glides the projects list to its new layout after a project changes category
 * (FLIP), the way dnd-kit does while categories are reordered. Put `listRef` on
 * the list and call `animateShift` in the handler that moves the project,
 * before setting state.
 *
 * Only elements that stay mounted glide. The moved card is mounted anew in its
 * category, and the drag overlay flies to it instead.
 */
export const useAnimatedListShift = () => {
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const animateShift = () => {
    const list = listRef.current;
    if (!list || reduceMotion) return;
    const before = tops(list);

    // By the next frame React has committed the move and dnd-kit has measured
    // where the overlay lands, which transforms started earlier would throw off.
    requestAnimationFrame(() => {
      const after = tops(list);
      const shiftOf = (el: HTMLElement | null) => {
        const from = el && before.get(el);
        const to = el && after.get(el);
        return from && to
          ? { x: from.left - to.left, y: from.top - to.top }
          : null;
      };

      for (const el of after.keys()) {
        const shift = shiftOf(el);
        if (!shift) continue;
        // A card moves with its section, so it only makes up the difference.
        const section = el.matches(CARD)
          ? shiftOf(el.closest<HTMLElement>(SECTION))
          : null;
        const x = shift.x - (section?.x ?? 0);
        const y = shift.y - (section?.y ?? 0);
        if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
        el.animate(
          [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
          TIMING,
        );
      }
    });
  };

  return { listRef, animateShift };
};
