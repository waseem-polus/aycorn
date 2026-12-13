import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { PAGE_TRANSITION } from "@/features/drawer-pages/page-motion";

type Props = {
  /** Identifies the page shown; a new key animates to it. */
  pageKey: string;
  /** How deep the page sits (the first page is 0). Deeper slides in; shallower slides back. */
  depth: number;
  children: React.ReactNode;
};

/** 1: pushing a page on (going deeper). -1: popping back off. */
type Direction = 1 | -1;

// iOS-like navigation: the pushed page covers the old one, which slides a
// little left and dims underneath; going back reverses it.
const variants: Variants = {
  enter: (direction: Direction) =>
    direction === 1
      ? { x: "100%", opacity: 1, zIndex: 1 }
      : { x: "-25%", opacity: 0.5, zIndex: 0 },
  shown: { x: 0, opacity: 1 },
  exit: (direction: Direction) =>
    direction === 1
      ? { x: "-25%", opacity: 0.5, zIndex: 0 }
      : { x: "100%", opacity: 1, zIndex: 1 },
};

/**
 * Animates between the pages of a paged drawer like a navigation stack, so
 * moving through it reads as stacking pages and lifting them off rather than
 * swapping content in place. The page leaving stays mounted until its slide
 * ends. Respects reduced motion (pages then switch instantly).
 *
 * Fills its container, which needs a definite height (an `ExpandableDrawer`,
 * or a page inside one, for a nested stack). Each page is laid out as a flex
 * column filling the stack, like a drawer page normally is.
 */
export function DrawerPageStack({ pageKey, depth, children }: Props) {
  const reduceMotion = useReducedMotion();
  // Derived while rendering, so the first frame of a change already knows its direction.
  const [last, setLast] = useState({
    pageKey,
    depth,
    direction: 1 as Direction,
  });
  if (last.pageKey !== pageKey) {
    setLast({ pageKey, depth, direction: depth >= last.depth ? 1 : -1 });
  }

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <AnimatePresence initial={false} custom={last.direction}>
        <motion.div
          key={pageKey}
          custom={last.direction}
          variants={variants}
          initial="enter"
          animate="shown"
          exit="exit"
          transition={reduceMotion ? { duration: 0 } : PAGE_TRANSITION}
          className="absolute inset-0 flex flex-col bg-popover shadow-[0_0_24px_-8px] shadow-black/40"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
