import type { Ref } from "react";
import { TaskActivity } from "@/features/task/activity/task-activity";
import { CommentComposer } from "@/features/task/activity/task-activity/comment-composer";

/**
 * A task's comment box above its newest-first timeline: the task page's
 * Activity tab and the task drawer's activity drawer. Fills a flex column.
 */
export function TaskActivityPanel({
  taskId,
  composerRef,
  initialDraft,
  onDraftChange,
}: {
  taskId: number;
  composerRef?: Ref<HTMLTextAreaElement>;
  /** Restores a half-written comment where closing unmounts the panel. */
  initialDraft?: string;
  onDraftChange?: (draft: string) => void;
}) {
  return (
    <>
      {taskId !== 0 && (
        <div className="shrink-0 px-5 pt-2 pb-1">
          <CommentComposer
            ref={composerRef}
            taskId={taskId}
            initialDraft={initialDraft}
            onDraftChange={onDraftChange}
          />
        </div>
      )}
      <TaskActivity key={taskId} taskId={taskId} />
    </>
  );
}
