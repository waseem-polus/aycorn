import { useHotkey } from "@tanstack/react-hotkeys";
import {
  MessageSquareIcon,
  LinkIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";
import {
  taskPanelHotkey,
  taskPanelTabHotkeys,
  type TaskPanelTab,
  type TaskSidePanelState,
} from "@/features/task/task-page/hooks/useTaskSidePanel";

const tabIcons = {
  details: SlidersHorizontalIcon,
  activity: MessageSquareIcon,
  links: LinkIcon,
};

/**
 * Binds the side panel's hotkeys and lists them in the palette: `Mod+.`
 * toggles the panel on its last tab, and each tab's own hotkey toggles that
 * tab. Opening moves focus into the tab; closing hands it back.
 */
export const useTaskSidePanelShortcut = ({
  panel,
  focusActiveTab,
  releaseFocus,
}: {
  panel: TaskSidePanelState;
  focusActiveTab: () => void;
  releaseFocus: () => void;
}) => {
  const toggle = (tab?: TaskPanelTab) => {
    if (panel.wouldClose(tab)) {
      releaseFocus();
      panel.toggle(tab);
      return;
    }
    panel.toggle(tab);
    focusActiveTab();
  };

  // Alt+Shift combos default to ignoring inputs; these must work while typing
  // in the task body.
  useHotkey(taskPanelHotkey, () => toggle());
  useHotkey(taskPanelTabHotkeys.details, () => toggle("details"), {
    ignoreInputs: false,
  });
  useHotkey(taskPanelTabHotkeys.activity, () => toggle("activity"), {
    ignoreInputs: false,
  });
  useHotkey(taskPanelTabHotkeys.links, () => toggle("links"), {
    ignoreInputs: false,
  });

  const tabCommand = (tab: TaskPanelTab) => {
    const closes = panel.wouldClose(tab);
    return {
      id: `task.panel.${tab}`,
      title: `${closes ? "Hide" : "Show"} ${tab} tab`,
      group: "Task",
      icon: tabIcons[tab],
      keywords: ["panel", "side", "tab", tab],
      hotkey: taskPanelTabHotkeys[tab],
      run: () => toggle(tab),
    };
  };

  useRegisterCommands([
    {
      id: "task.panel.toggle",
      title: panel.open ? "Hide side panel" : "Show side panel",
      group: "Task",
      icon: panel.open ? PanelRightCloseIcon : PanelRightOpenIcon,
      keywords: [
        "toggle",
        "details",
        "properties",
        "activity",
        "comments",
        "links",
        "collapse",
        "expand",
      ],
      hotkey: taskPanelHotkey,
      run: () => toggle(),
    },
    tabCommand("details"),
    tabCommand("activity"),
    tabCommand("links"),
  ]);
};
