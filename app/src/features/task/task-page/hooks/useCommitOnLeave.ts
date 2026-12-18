import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Runs `commit` when the component goes away, to save edits still waiting on a
 * blur or a debounce. Leaving by the browser's Back (or a phone's back swipe)
 * gives neither a chance to fire.
 *
 * A layout effect's cleanup, because it runs while child refs (the editor, the
 * title) are still attached.
 */
export const useCommitOnLeave = (commit: () => void) => {
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  });
  useLayoutEffect(() => () => latest.current(), []);
};
