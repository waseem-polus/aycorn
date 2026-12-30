import { motion, useReducedMotion } from "framer-motion";
import { useContext, type ReactNode } from "react";
import { transition } from "@/features/calendar/animations";
import { MonthMotionContext } from "@/features/calendar/views/monthView/month-motion-context";

/**
 * Places one card on the month grid. It fades in when its task first shows,
 * and glides from its old spot when the task moves, even to another day cell.
 */
export function MonthCardMotion({
  taskId,
  segment,
  delay,
  children,
}: {
  taskId: number;
  /** Which week of the task this card draws, matching it up across a move. */
  segment: number;
  delay: number;
  children: ReactNode;
}) {
  const { layoutKey, known } = useContext(MonthMotionContext);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      // Raised so a gliding card passes over the cards it crosses.
      className="relative z-10"
      layout={reduceMotion ? false : "position"}
      layoutId={reduceMotion ? undefined : `month-card-${taskId}-${segment}`}
      layoutDependency={layoutKey}
      initial={known.has(taskId) ? false : { opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        delay,
        ...transition,
        layout: { duration: 0.25, ease: [0.2, 0, 0, 1] },
      }}
    >
      {children}
    </motion.div>
  );
}
