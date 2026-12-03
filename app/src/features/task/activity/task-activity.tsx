import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityEventRow } from "@/features/task/activity/task-activity/activity-event-row";
import { CommentCard } from "@/features/task/activity/task-activity/comment-card";
import { useTaskActivityQuery } from "@/features/task/activity/queries/useTaskActivityQuery";

/** The task's timeline: change events and comments, newest first. */
export function TaskActivity({ taskId }: { taskId: number }) {
  const { data, isPending, isError } = useTaskActivityQuery(taskId);
  const listRef = useRef<HTMLOListElement>(null);

  // The server sends the timeline oldest first.
  const newestFirst = data ? [...data].reverse() : [];

  // Bring a newly posted comment (the top of the list) into view: the composer
  // sits below the scrolling timeline, so the list may be scrolled past it.
  const latestCommentId = data?.reduce(
    (latest, entry) => (entry.Kind === "comment" ? Math.max(latest, entry.ID) : latest),
    0,
  );
  const seenCommentId = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (latestCommentId === undefined) return;
    const previous = seenCommentId.current;
    seenCommentId.current = latestCommentId;
    if (previous !== undefined && latestCommentId > previous) {
      listRef.current?.firstElementChild?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [latestCommentId]);

  return (
    <section aria-labelledby="task-activity-heading" className="flex flex-col gap-2">
      <h3 id="task-activity-heading" className="text-sm font-semibold">
        Activity
      </h3>
      {isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : isError ? (
        <p className="text-sm text-muted-foreground">Couldn't load activity.</p>
      ) : (
        <ol ref={listRef} className="flex flex-col">
          {newestFirst.map((entry) =>
            entry.Kind === "comment" ? (
              <CommentCard key={entry.ID} comment={entry} />
            ) : (
              <ActivityEventRow key={entry.ID} entry={entry} />
            ),
          )}
        </ol>
      )}
    </section>
  );
}
