import { useTaskActivityQuery } from "@/features/task/activity/queries/useTaskActivityQuery";
import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";

/**
 * What the panel's tab buttons summarize about a task: its comment count and
 * its blocker and subtask progress. Shared by the desktop rail and the mobile
 * bottom nav so the two show the same thing. Callers derive "has blockers"
 * locally (`!!blockers?.type && blockers.total > 0`) so TypeScript narrows.
 */
export const useTaskPanelSummary = (taskId: number) => {
  const blockers = useRelationshipProgress(taskId, "blocking");
  const subtasks = useRelationshipProgress(taskId, "subtask");
  const { data: activity } = useTaskActivityQuery(taskId);

  return {
    blockers,
    subtasks,
    commentCount:
      activity?.filter((entry) => entry.Kind === "comment").length ?? 0,
  };
};
