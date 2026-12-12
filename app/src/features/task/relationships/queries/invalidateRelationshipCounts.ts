import { queryClient } from "@/lib/query-client";

/**
 * Task listings carry each task's unresolved-blocker and subtask counts, so a
 * link change makes them stale on both ends — and the other end can live in
 * any project. Invalidating the prefixes only refetches mounted lists.
 */
export const invalidateRelationshipCounts = () => {
  queryClient.invalidateQueries({ queryKey: ["projectDetails"] });
  queryClient.invalidateQueries({ queryKey: ["upcomingTasks"] });
};
