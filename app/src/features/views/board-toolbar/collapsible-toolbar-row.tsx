import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Props = {
  shown: boolean;
  children: React.ReactNode;
};

/**
 * Slides a toolbar row (the filter row, the phone's search) open and closed.
 * The row is unmounted while hidden. Expects a `gap-2` column as its parent:
 * `-mt-2` cancels that gap and the inner `pt-2` restores it, so the gap
 * collapses along with the row.
 *
 * The clip box is 4px wider and taller than the row, so focus rings show.
 * `overflow-clip` rather than `hidden`: focusing a field while the row is still
 * opening would scroll a `hidden` box, pushing the field into the row above.
 */
export function CollapsibleToolbarRow({ shown, children }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {shown && (
        <motion.div
          key="row"
          initial={{ height: 0, opacity: 0, marginBottom: 0 }}
          animate={{ height: "auto", opacity: 1, marginBottom: -4 }}
          exit={{ height: 0, opacity: 0, marginBottom: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeInOut" }}
          className="-mx-1 -mt-2 min-w-0 overflow-clip"
        >
          <div className="flex min-w-0 items-center justify-between gap-2 px-1 pt-2 pb-1">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
