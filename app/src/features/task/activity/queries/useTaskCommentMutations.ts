import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import type { TaskComment } from "@/features/task/activity/types";

const sendComment = async (
  url: string,
  method: "POST" | "PUT",
  body: string,
): Promise<TaskComment> => {
  const res = await fetch(url, { method, body: JSON.stringify({ body }) });
  if (!res.ok) throw new Error((await res.text()) || "Request failed");
  return res.json();
};

/** Create, edit and delete comments on one task's timeline. */
export function useTaskCommentMutations(taskId: number) {
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["taskActivity", taskId] });

  const create = useMutation({
    mutationFn: (body: string) =>
      sendComment(`/api/task/comment/${taskId}`, "POST", body),
    onSuccess: invalidate,
    onError: () => toast.error("Failed to add comment."),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: string }) =>
      sendComment(`/api/task-comment/${id}`, "PUT", body),
    onSuccess: invalidate,
    onError: () => toast.error("Failed to save comment."),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/task-comment/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: invalidate,
    onError: () => toast.error("Failed to delete comment."),
  });

  return { create, update, remove };
}
