import { useCallback } from "react";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/useMobile";
import {
  useCreateLinkedTaskMutation,
  type CreateLinkedTaskInput,
  type CreateLinkedTaskResult,
} from "@/features/task/relationships/queries/useCreateLinkedTaskMutation";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { useEnclosingTaskDrawer } from "@/features/task/task-drawer/enclosing-task-drawer-context";

/**
 * The "Create new task" flow of the link picker: create the task already
 * linked, then open it in the side drawer — replacing the task drawer this is
 * called from, if any. A phone stays on the links list, where the new task
 * shows up and opens with a tap.
 */
export function useCreateLinkedTask() {
  const mutation = useCreateLinkedTaskMutation();
  const { openTask } = useTaskDrawer();
  const enclosingDrawer = useEnclosingTaskDrawer();
  const isMobile = useIsMobile();

  const createLinkedTask = useCallback(
    (
      input: CreateLinkedTaskInput,
      onCreated?: (result: CreateLinkedTaskResult) => void,
    ) =>
      mutation.mutate(input, {
        onSuccess: (result) => {
          onCreated?.(result);
          if (isMobile) {
            toast(`Created '${result.task.Name || "Untitled Task"}'`);
            return;
          }
          // Close first so the old drawer commits its pending edits.
          enclosingDrawer?.close();
          openTask(result.task.ID);
        },
      }),
    [mutation, enclosingDrawer, openTask, isMobile],
  );

  return { createLinkedTask, isPending: mutation.isPending };
}
