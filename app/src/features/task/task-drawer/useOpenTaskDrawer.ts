import { useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import type { ChecklistTask } from "@/types/types";
import { isPortalEvent } from "@/utils/is-portal-event";

/**
 * Click (or keyboard) handler for a task row/card that opens the task in the app-wide drawer.
 *
 * Rows must not host their own drawer: an edit that filters the task out of the
 * list unmounts the row, which would close a drawer living inside it.
 *
 * The task's project comes from the host's `projectIdOf` on cross-project
 * surfaces (/upcoming), else the ambient `ProjectContext` (the project page).
 * Skips clicks a selection/drag handler already claimed via `preventDefault`,
 * the same rule the old per-row `DrawerTrigger` followed, and clicks inside a
 * popover or drawer the row's badges opened.
 */
export function useOpenTaskDrawer(task: ChecklistTask) {
  const { openTask } = useTaskDrawer();
  const { projectIdOf } = useCalendarHost();
  const { Project } = useContext(ProjectContext);

  return (
    e?: Pick<
      React.SyntheticEvent,
      "defaultPrevented" | "currentTarget" | "target"
    >,
  ) => {
    if (e?.defaultPrevented || (e && isPortalEvent(e))) return;
    const projectId = projectIdOf?.(task) ?? Project.ID;
    openTask(task.ID, { ...task, ProjectID: projectId });
  };
}
