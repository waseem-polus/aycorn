import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import { invalidateTaskActivity } from "@/features/task/activity/queries/invalidateTaskActivity";
import { invalidateRelationshipCounts } from "@/features/task/relationships/queries/invalidateRelationshipCounts";

type ChangeRelationshipInput = {
  relationshipId: number;
  fromTaskId: number;
  toTaskId: number;
  typeId: number;
};

/** Changes an existing link's type and/or direction. */
export function useChangeTaskRelationshipMutation() {
  return useMutation({
    mutationFn: async ({ relationshipId, ...body }: ChangeRelationshipInput) => {
      const res = await fetch(`/api/task-relationship/${relationshipId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: ["taskRelationships", input.fromTaskId] });
      queryClient.invalidateQueries({ queryKey: ["taskRelationships", input.toTaskId] });
      invalidateTaskActivity();
      invalidateRelationshipCounts();
    },
    onError: (err) => toast.error(err.message || "Failed to change link type."),
  });
}
