import { useState } from "react";
import { defaultTaskContextValue, TaskContext } from "./TaskContext";
import { useSyncServerTaskFields } from "@/contexts/task/useSyncServerTaskFields";
import type { ChecklistTask } from "@/types/types";

export function TaskProvider({
  defaultState = defaultTaskContextValue.state,
  children,
}: {
  defaultState?: ChecklistTask;
  children: React.ReactNode;
}) {
  const [task, setTask] = useState<ChecklistTask>(defaultState);
  useSyncServerTaskFields(task, setTask);

  return (
    <TaskContext.Provider value={{ state: task, setState: setTask }}>
      {children}
    </TaskContext.Provider>
  );
}
