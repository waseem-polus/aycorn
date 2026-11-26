import { createContext, useContext } from "react";

export type TaskDrawerContextValue = {
  /** Opens a task in the app-wide side drawer, replacing whatever it showed. */
  openTask: (taskId: number) => void;
};

export const TaskDrawerContext = createContext<TaskDrawerContextValue>({
  openTask: () => {},
});

export const useTaskDrawer = () => useContext(TaskDrawerContext);
