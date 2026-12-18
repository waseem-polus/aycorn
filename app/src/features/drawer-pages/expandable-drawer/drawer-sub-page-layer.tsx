import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import type { OpenSubPage } from "@/features/drawer-pages/drawer-sub-page-host";
import { COVERED, PAGE_TRANSITION } from "@/features/drawer-pages/page-motion";
import { DRAWER_TOUCH_SIZING } from "@/features/drawer-pages/drawer-sizes";
import { cn } from "@/lib/utils";

type Props = {
  /** Bottom to top. */
  pages: OpenSubPage[];
  children: React.ReactNode;
};

/**
 * The drawer's pages with any open sub-pages stacked on top: the pages
 * underneath slide a little left, dim, and go inert (but stay mounted); a
 * sub-page slides in from the right, and back off.
 */
export function DrawerSubPageLayer({ pages, children }: Props) {
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion ? { duration: 0 } : PAGE_TRANSITION;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <motion.div
        className="flex min-h-0 flex-1 flex-col"
        animate={pages.length > 0 ? COVERED : { x: 0, opacity: 1 }}
        transition={transition}
        inert={pages.length > 0}
      >
        {children}
      </motion.div>
      <AnimatePresence initial={false}>
        {pages.map((page, i) => (
          <motion.div
            key={page.key}
            initial={{ x: "100%" }}
            animate={i < pages.length - 1 ? COVERED : { x: 0, opacity: 1 }}
            inert={i < pages.length - 1}
            exit={{ x: "100%" }}
            transition={transition}
            className={cn(
              "absolute inset-0 flex flex-col bg-popover shadow-[0_0_24px_-8px] shadow-black/40",
              // Touch-sized even in a drawer that doesn't size all its content (the task drawer).
              DRAWER_TOUCH_SIZING,
            )}
          >
            <DrawerPageHeader
              title={page.title}
              description={page.description}
              onBack={page.onBack}
              actions={page.actions}
            />
            {page.body}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
