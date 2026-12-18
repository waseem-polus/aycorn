import { useEffect, useState } from "react";
import { useHistoryEntryKey } from "@/features/navigation/useHistoryEntryKey";

// In memory on purpose: a reload starts fresh, as plain component state does.
const saved = new Map<string, unknown>();

/**
 * `useState` that survives leaving the page and coming Back to it. The value
 * belongs to the browser history entry, so Back restores what that visit
 * showed, while opening the page anew (a link, the sidebar) starts from
 * `initial`. For view state worth keeping while a task is open on its own
 * page, such as a board's search.
 */
export function useHistoryEntryState<T>(name: string, initial: () => T) {
  const key = `${useHistoryEntryKey()}|${name}`;
  const [value, setValue] = useState<T>(() =>
    saved.has(key) ? (saved.get(key) as T) : initial(),
  );

  // Also on a new key: switching views moves the page to another entry.
  useEffect(() => {
    saved.set(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
