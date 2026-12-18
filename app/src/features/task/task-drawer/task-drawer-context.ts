import { createContext, useContext } from "react";
import type { TaskWithProject } from "@/types/types";

export type TaskDrawerContextValue = {
  /**
   * Opens a task in the app-wide side drawer, replacing whatever it showed. On
   * a phone it goes to the task's page instead (and `seed` isn't needed).
   * Pass `seed` when the caller already holds the task (a list row) so the
   * drawer opens at once instead of waiting on a fetch.
   */
  openTask: (taskId: number, seed?: TaskWithProject) => void;
};

export const TaskDrawerContext = createContext<TaskDrawerContextValue>({
  openTask: () => {},
});

export const useTaskDrawer = () => useContext(TaskDrawerContext);
