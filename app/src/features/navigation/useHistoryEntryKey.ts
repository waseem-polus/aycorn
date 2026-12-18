import { useState } from "react";
import { useRouterState } from "@tanstack/react-router";

/**
 * Identifies this page's visit: the browser history entry plus the page's own
 * path. Back returns to the same key; opening the page anew gets another one.
 *
 * The path is the one the page mounted on, because while another page loads
 * the location is already that page's, and this one must not write to its state.
 */
export const useHistoryEntryKey = () => {
  const location = useRouterState({ select: (s) => s.location });
  const [pathname] = useState(location.pathname);
  return `${location.state.__TSR_key ?? location.href}|${pathname}`;
};
