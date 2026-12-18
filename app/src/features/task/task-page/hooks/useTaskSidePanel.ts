import type { Hotkey } from "@tanstack/hotkeys";
import { useLocalStorage } from "@/features/calendar/hooks";
import { useIsMobile } from "@/hooks/useMobile";
import { useTaskSheet } from "@/features/task/task-page/hooks/useTaskSheet";

export type TaskPanelTab = "details" | "activity" | "links";

/** Toggles the task page's side panel on its last tab. Also drives hints. */
export const taskPanelHotkey = "Mod+." as Hotkey;

/**
 * Per-tab toggles: open the panel on the tab, switch to it, or close the
 * panel when it's already showing that tab. Also drive the rail's hints.
 */
export const taskPanelTabHotkeys: Record<TaskPanelTab, Hotkey> = {
  details: "Alt+Shift+D" as Hotkey,
  activity: "Alt+Shift+A" as Hotkey,
  links: "Alt+Shift+L" as Hotkey,
};

/**
 * Open state and tab of the task page's side panel. On desktop both persist,
 * so the panel stays how the user left it. On mobile the panel is a bottom
 * sheet whose state lives in browser history (see `useTaskSheet`): it starts
 * closed on a task opened anew, and Back steps through it.
 */
export const useTaskSidePanel = () => {
  const isMobile = useIsMobile();
  const [desktopOpen, setDesktopOpen] = useLocalStorage(
    "aycorn.taskPage.panelOpen",
    true,
  );
  const taskSheet = useTaskSheet();
  const [storedTab, setStoredTab] = useLocalStorage<TaskPanelTab>(
    "aycorn.taskPage.panelTab",
    "details",
  );

  const open = isMobile ? !!taskSheet.sheet : desktopOpen;
  const tab = (isMobile && taskSheet.sheet?.tab) || storedTab;

  const setOpen = (next: boolean) => {
    if (!isMobile) setDesktopOpen(next);
    else if (next) taskSheet.show(storedTab);
    else taskSheet.close();
  };

  const setTab = (next: TaskPanelTab) => {
    setStoredTab(next);
    if (isMobile && open) taskSheet.show(next);
  };

  /** Opens the panel on `next`, whatever it was showing. */
  const show = (next: TaskPanelTab) => {
    setStoredTab(next);
    if (isMobile) taskSheet.show(next);
    else setDesktopOpen(true);
  };

  /**
   * Whether toggling `next` (or, without one, the last tab) would close the
   * panel: it's open and already showing that tab.
   */
  const wouldClose = (next?: TaskPanelTab) =>
    open && (next === undefined || next === tab);

  /**
   * Activity-bar toggle: closed, opens on `next` (or the last tab); open on
   * another tab, switches to `next`; open on `next` itself, closes.
   */
  const toggle = (next?: TaskPanelTab) => {
    if (wouldClose(next)) setOpen(false);
    else if (next) show(next);
    else setOpen(true);
  };

  return { open, setOpen, tab, setTab, show, toggle, wouldClose };
};

export type TaskSidePanelState = ReturnType<typeof useTaskSidePanel>;
