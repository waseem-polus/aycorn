import { useHotkey } from "@tanstack/react-hotkeys";
import { PanelRightCloseIcon, PanelRightOpenIcon } from "lucide-react";
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";
import { taskPanelHotkey } from "@/features/task/task-page/hooks/useTaskSidePanel";

/** Binds the side panel's hotkey and lists the same toggle in the palette. */
export const useTaskSidePanelShortcut = ({
  open,
  toggle,
}: {
  open: boolean;
  toggle: () => void;
}) => {
  useHotkey(taskPanelHotkey, toggle);

  useRegisterCommands([
    {
      id: "task.panel.toggle",
      title: open ? "Hide side panel" : "Show side panel",
      group: "Task",
      icon: open ? PanelRightCloseIcon : PanelRightOpenIcon,
      keywords: ["toggle", "details", "properties", "links", "collapse", "expand"],
      hotkey: taskPanelHotkey,
      run: toggle,
    },
  ]);
};
