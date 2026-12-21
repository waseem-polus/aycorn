import { useEnclosingTaskDrawer } from "@/features/task/task-drawer/enclosing-task-drawer-context";

/**
 * Click handler for a `Link` to a linked task.
 *
 * Inside a task drawer the link goes to the task's full page (closing the
 * drawer first, so its pending edits are saved). Anywhere else a plain click
 * calls `openTask` instead; a modified click still follows the link (e.g.
 * Cmd-click for a new tab). `onLeave` runs when the click opens the task in
 * this tab.
 */
export function useLinkedTaskClick(openTask: () => void, onLeave?: () => void) {
  const enclosingDrawer = useEnclosingTaskDrawer();

  return (e: React.MouseEvent) => {
    if (enclosingDrawer) {
      onLeave?.();
      enclosingDrawer.close();
      return;
    }
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    onLeave?.();
    openTask();
  };
}
