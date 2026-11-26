import { useState } from "react";
import type { Hotkey } from "@tanstack/hotkeys";
import { useLocalStorage } from "@/features/calendar/hooks";
import { useIsMobile } from "@/hooks/useMobile";

export type TaskPanelTab = "details" | "links";

/** Toggles the task page's side panel. Also drives its tooltip hints. */
export const taskPanelHotkey = "Mod+." as Hotkey;

/**
 * Open state and tab of the task page's side panel. On desktop both persist,
 * so the panel stays how the user left it. On mobile the panel is a bottom
 * sheet that always starts closed.
 */
export const useTaskSidePanel = () => {
  const isMobile = useIsMobile();
  const [desktopOpen, setDesktopOpen] = useLocalStorage(
    "aycorn.taskPage.panelOpen",
    true,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useLocalStorage<TaskPanelTab>(
    "aycorn.taskPage.panelTab",
    "details",
  );

  const open = isMobile ? mobileOpen : desktopOpen;
  const setOpen = isMobile ? setMobileOpen : setDesktopOpen;

  const show = (next: TaskPanelTab) => {
    setTab(next);
    setOpen(true);
  };

  const toggle = () => setOpen((current) => !current);

  return { open, setOpen, toggle, tab, setTab, show };
};
