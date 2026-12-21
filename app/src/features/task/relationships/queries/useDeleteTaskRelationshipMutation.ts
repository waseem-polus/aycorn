import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import { invalidateTaskActivity } from "@/features/task/activity/queries/invalidateTaskActivity";
import { invalidateRelationshipCounts } from "@/features/task/relationships/queries/invalidateRelationshipCounts";

type DeleteRelationshipInput = {
  relationshipId: number;
  /** The tasks at the link's two ends. */
  taskId: number;
  otherTaskId: number;
};

export function useDeleteTaskRelationshipMutation() {
  return useMutation({
    mutationFn: async (input: DeleteRelationshipInput) => {
      const res = await fetch(`/api/task-relationship/${input.relationshipId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: ["taskRelationships", input.taskId] });
      queryClient.invalidateQueries({ queryKey: ["taskRelationships", input.otherTaskId] });
      invalidateTaskActivity();
      invalidateRelationshipCounts();
    },
    onError: (err) => toast.error(err.message || "Failed to remove relationship."),
  });
}
