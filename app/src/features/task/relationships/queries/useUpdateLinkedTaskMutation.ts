import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import { invalidateTaskActivity } from "@/features/task/activity/queries/invalidateTaskActivity";
import type { BulkResult, Priority } from "@/types/types";

type LinkedTaskChanges = {
  Stage?: number;
  Priority?: Priority;
  Assignee?: string;
};

/**
 * Edits a task shown as a link on another task (status, priority, assignee) through
 * the task bulk endpoint, with a single id. The linked task can live in any
 * project, so every list that might show it is invalidated.
 */
export function useUpdateLinkedTaskMutation() {
  return useMutation({
    mutationFn: async ({
      taskId,
      changes,
    }: {
      taskId: number;
      changes: LinkedTaskChanges;
    }) => {
      const res = await fetch("/api/task/bulk", {
        method: "PUT",
        body: JSON.stringify({ ids: [taskId], changes }),
      });
      if (!res.ok) throw new Error(await res.text());
      const result = (await res.json()) as BulkResult;
      if (result.success === 0) throw new Error("Task not found.");
    },
    onSuccess: (_data, { taskId }) => {
      // Any task linked to this one shows its status/priority in its list.
      queryClient.invalidateQueries({ queryKey: ["taskRelationships"] });
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["projectDetails"] });
      queryClient.invalidateQueries({ queryKey: ["upcomingTasks"] });
      queryClient.invalidateQueries({ queryKey: ["taskFacets"] });
      invalidateTaskActivity();
    },
    onError: (err) => toast.error(err.message || "Failed to update task."),
  });
}
