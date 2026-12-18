import { useCallback, useEffect, useRef } from "react";
import { useHistoryEntryKey } from "@/features/navigation/useHistoryEntryKey";

type Position = { top: number; left: number };

const saved = new Map<string, Position>();

/** How long a list may take to load its rows before we stop waiting for them. */
const RESTORE_WINDOW_MS = 3000;

/**
 * Ref for a list's scroll container that puts it back where it was when the
 * user returns with Back. The router's own restoration runs once, as the page
 * renders, when a list that is still fetching has nothing to scroll; this
 * retries as the rows arrive, until it gets there or the user touches the list.
 *
 * `name` tells apart the scroll containers of one page.
 */
export function useRestoredScroll(name: string) {
  const key = `${useHistoryEntryKey()}|${name}`;
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  return useCallback((element: HTMLElement | null) => {
    if (!element) return;
    let target = saved.get(keyRef.current) ?? null;

    const attempt = () => {
      if (!target) return;
      element.scrollTop = target.top;
      element.scrollLeft = target.left;
      const reached =
        Math.abs(element.scrollTop - target.top) <= 1 &&
        Math.abs(element.scrollLeft - target.left) <= 1;
      if (reached) stopRestoring();
    };
    const observer = new MutationObserver(attempt);
    const stopRestoring = () => {
      target = null;
      observer.disconnect();
    };
    const timer = setTimeout(stopRestoring, RESTORE_WINDOW_MS);

    // Not while restoring: a list that is still short reports position 0.
    const save = () => {
      if (target) return;
      saved.set(keyRef.current, {
        top: element.scrollTop,
        left: element.scrollLeft,
      });
    };

    element.addEventListener("scroll", save, { passive: true });
    element.addEventListener("pointerdown", stopRestoring);
    element.addEventListener("wheel", stopRestoring, { passive: true });
    if (target) {
      observer.observe(element, { childList: true, subtree: true });
      attempt();
    }

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      element.removeEventListener("scroll", save);
      element.removeEventListener("pointerdown", stopRestoring);
      element.removeEventListener("wheel", stopRestoring);
    };
  }, []);
}
