import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import type { BulkResult, ChecklistTask } from "@/types/types";
import { invalidateTaskActivity } from "@/features/task/activity/queries/invalidateTaskActivity";

export type CreateLinkedTaskInput = {
  projectId: number;
  name: string;
  typeId: number;
  /** From the linked tasks' side: "from" makes each of them the link's source. */
  direction: "from" | "to";
  taskIds: number[];
};

export type CreateLinkedTaskResult = BulkResult & { task: ChecklistTask };

/** Creates a task and links it to `taskIds` in one server transaction. */
export function useCreateLinkedTaskMutation() {
  return useMutation({
    mutationFn: async (input: CreateLinkedTaskInput) => {
      const res = await fetch("/api/task-relationship/bulk/new-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as CreateLinkedTaskResult;
    },
    onSuccess: (result, input) => {
      for (const id of [...input.taskIds, result.task.ID]) {
        queryClient.invalidateQueries({ queryKey: ["taskRelationships", id] });
      }
      queryClient.invalidateQueries({ queryKey: ["projectDetails", input.projectId] });
      queryClient.invalidateQueries({ queryKey: ["upcomingTasks"] });
      queryClient.invalidateQueries({ queryKey: ["allTasksForRelationship"] });
      invalidateTaskActivity();
    },
    onError: (err) => toast.error(err.message || "Failed to create linked task."),
  });
}
