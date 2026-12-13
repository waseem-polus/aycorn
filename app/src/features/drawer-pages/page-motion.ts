import type { Transition } from "framer-motion";

/** How drawer pages slide (iOS-like ease), shared by `DrawerPageStack` and sub-pages. */
export const PAGE_TRANSITION: Transition = {
  type: "tween",
  duration: 0.3,
  ease: [0.32, 0.72, 0, 1],
};

/** Where a page sits while another is stacked over it: nudged left and dimmed. */
export const COVERED = { x: "-25%", opacity: 0.5 };
