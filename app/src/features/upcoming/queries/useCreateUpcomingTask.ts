import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { defaultTaskContextValue } from "@/contexts/task/TaskContext";
import { getDefaultChecklistId } from "@/features/checklists/default-checklist";
import { getDefaultStageId } from "@/features/stage/default-stage";
import { queryClient } from "@/lib/query-client";
import {
  fetchProjectDetails,
  projectDetailsKey,
} from "@/queries/useProjectDetailsQuery";
import { useTaskMutation } from "@/queries/useTaskMutation";
import type { ChecklistTask } from "@/types/types";

/**
 * Creates an empty task in a project that isn't loaded, with the same defaults
 * as the project page: its default checklist and its workflow's open stage.
 */
export function useCreateUpcomingTask() {
  const { create } = useTaskMutation(null);

  return useMutation({
    mutationFn: async (projectId: number): Promise<ChecklistTask> => {
      const { Checklists, Stages } = await queryClient
        .fetchQuery({
          queryKey: projectDetailsKey(projectId, "", []),
          queryFn: () => fetchProjectDetails(projectId, "", []),
          staleTime: 0,
        })
        .catch((error: unknown) => {
          // `create` toasts its own failures; this one happens before it.
          toast.error("Failed to create task");
          throw error;
        });

      return create.mutateAsync({
        ...defaultTaskContextValue.state,
        Checklist: getDefaultChecklistId(Checklists),
        Stage: getDefaultStageId(Stages),
      });
    },
  });
}
