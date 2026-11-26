import { useQuery } from "@tanstack/react-query";
import type { TaskActivity } from "@/features/task/activity/types";

const fetchTaskActivity = async (taskId: number): Promise<TaskActivity[]> => {
  const res = await fetch(`/api/task/activity/${taskId}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

/** A task's timeline (change events and comments), oldest first. */
export function useTaskActivityQuery(taskId: number) {
  return useQuery({
    queryKey: ["taskActivity", taskId],
    queryFn: () => fetchTaskActivity(taskId),
    enabled: taskId !== 0,
  });
}
