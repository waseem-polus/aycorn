import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ChecklistTask } from "@/types/types";

export const SERVER_TASK_FIELDS_KEY = "serverTaskFields";

type ServerTaskFields = Pick<ChecklistTask, "TimeCompleted" | "TimeModified">;

/**
 * Copies the fields the server sets by itself into the open task's state, which
 * is otherwise seeded once. Without this, completing a task goes unseen until a
 * reload, and the next save writes the old completion time back over it.
 * Task mutations invalidate the key.
 */
export const useSyncServerTaskFields = (
  task: ChecklistTask,
  setTask: (task: ChecklistTask) => void,
) => {
  const { data } = useQuery({
    queryKey: [SERVER_TASK_FIELDS_KEY, task.ID],
    queryFn: async (): Promise<ServerTaskFields> => {
      const res = await fetch(`/api/task/${task.ID}`);
      if (!res.ok) throw new Error("Failed to refresh task");
      const { TimeCompleted, TimeModified } = await res.json();
      return { TimeCompleted, TimeModified };
    },
    enabled: task.ID !== 0,
    // A copy kept from an earlier visit could be older than the seeded task.
    gcTime: 0,
  });

  useEffect(() => {
    if (data) setTask({ ...task, ...data });
    // Only a new answer from the server applies, not a local edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
};
