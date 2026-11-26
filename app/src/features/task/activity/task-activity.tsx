import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityEventRow } from "@/features/task/activity/task-activity/activity-event-row";
import { CommentCard } from "@/features/task/activity/task-activity/comment-card";
import { useTaskActivityQuery } from "@/features/task/activity/queries/useTaskActivityQuery";

/** The task's timeline: change events and comments, oldest first. */
export function TaskActivity({ taskId }: { taskId: number }) {
  const { data, isPending, isError } = useTaskActivityQuery(taskId);
  const endRef = useRef<HTMLDivElement>(null);

  // Bring a newly posted comment into view (the composer sits below the
  // scrolling timeline). The first load keeps the panel scrolled to the top.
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
      endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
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
        <ol className="flex flex-col">
          {data.map((entry) =>
            entry.Kind === "comment" ? (
              <CommentCard key={entry.ID} comment={entry} />
            ) : (
              <ActivityEventRow key={entry.ID} entry={entry} />
            ),
          )}
        </ol>
      )}
      <div ref={endRef} />
    </section>
  );
}
