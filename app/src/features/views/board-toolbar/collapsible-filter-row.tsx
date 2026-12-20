import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Props = {
  shown: boolean;
  children: React.ReactNode;
};

/**
 * Slides the filter row open and closed. The row is unmounted while hidden.
 * Expects a `gap-2` column as its parent: `-mt-2` cancels that gap and the
 * inner `pt-2` restores it, so the gap collapses along with the row.
 */
export function CollapsibleFilterRow({ shown, children }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {shown && (
        <motion.div
          key="filter-row"
          initial={{ height: 0, opacity: 0, overflow: "hidden" }}
          // Clips only while moving, so focus rings aren't cut off at rest.
          animate={{
            height: "auto",
            opacity: 1,
            transitionEnd: { overflow: "visible" },
          }}
          exit={{ height: 0, opacity: 0, overflow: "hidden" }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeInOut" }}
          className="-mt-2 min-w-0"
        >
          <div className="flex min-w-0 items-center gap-2 pt-2">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
