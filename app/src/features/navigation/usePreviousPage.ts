import { useSyncExternalStore } from "react";
import { useMatch, useRouter, useRouterState } from "@tanstack/react-router";
import {
  getPageHistory,
  subscribeToPageHistory,
} from "@/features/navigation/page-history";

/**
 * The page the user came from, or null for a page opened directly. Skips
 * entries of the current page itself (a switched view, an open task sheet), so
 * `goBack` always leaves the page and lands on the one `pathname` names.
 */
export const usePreviousPage = () => {
  const router = useRouter();
  const entries = useSyncExternalStore(subscribeToPageHistory, getPageHistory);
  const index = useRouterState({ select: (s) => s.location.state.__TSR_index });
  // This page's own path: while another page loads, the location is already
  // that page's, and the header must not change under the user.
  const ownPath = useMatch({ strict: false, select: (m) => m.pathname });

  const below = entries.lastIndexOf(ownPath, index);
  let previous = below !== -1 ? below : entries.indexOf(ownPath, index);
  while (previous >= 0 && entries[previous] === ownPath) previous--;

  const pathname = entries[previous];
  if (!pathname) return null;

  return {
    pathname,
    goBack: () =>
      router.history.go(previous - router.history.location.state.__TSR_index),
  };
};
