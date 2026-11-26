import { useCallback } from "react";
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
 * called from, if any.
 */
export function useCreateLinkedTask() {
  const mutation = useCreateLinkedTaskMutation();
  const { openTask } = useTaskDrawer();
  const enclosingDrawer = useEnclosingTaskDrawer();

  const createLinkedTask = useCallback(
    (
      input: CreateLinkedTaskInput,
      onCreated?: (result: CreateLinkedTaskResult) => void,
    ) =>
      mutation.mutate(input, {
        onSuccess: (result) => {
          onCreated?.(result);
          // Close first so the old drawer commits its pending edits.
          enclosingDrawer?.close();
          openTask(result.task.ID);
        },
      }),
    [mutation, enclosingDrawer, openTask],
  );

  return { createLinkedTask, isPending: mutation.isPending };
}
