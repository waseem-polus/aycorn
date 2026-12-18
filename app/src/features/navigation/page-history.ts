import type { RouterHistory } from "@tanstack/react-router";

const STORAGE_KEY = "aycorn.pageHistory";

/** The path at each browser history index; gaps are entries we never saw. */
type Entries = readonly (string | null | undefined)[];

const load = (): Entries => {
  try {
    const stored: unknown = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

let entries = load();
const listeners = new Set<() => void>();

/**
 * Records which page each history entry shows, because browsers don't let a
 * page read the entries behind it. Kept per tab, so it survives a reload just
 * as the tab's own history does. Call once, at startup.
 */
export const trackPageHistory = (history: RouterHistory) => {
  const record = () => {
    const { pathname, state } = history.location;
    const index = state.__TSR_index;
    if (entries[index] === pathname) return;
    const next = [...entries];
    next[index] = pathname;
    entries = next;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    listeners.forEach((listener) => listener());
  };
  record();
  history.subscribe(record);
};

export const subscribeToPageHistory = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getPageHistory = () => entries;
