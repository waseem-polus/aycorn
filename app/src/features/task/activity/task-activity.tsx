import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useLocalStorage } from "@/features/calendar/hooks";
import { ActivityEventRow } from "@/features/task/activity/task-activity/activity-event-row";
import { CommentCard } from "@/features/task/activity/task-activity/comment-card";
import { useTaskActivityQuery } from "@/features/task/activity/queries/useTaskActivityQuery";

export type ActivityFilter = "all" | "comments" | "history";

const emptyMessage: Record<ActivityFilter, string> = {
  all: "No activity yet.",
  comments: "No comments yet.",
  history: "No changes yet.",
};

/**
 * The task's timeline: change events and comments, newest first, filterable
 * to just comments or just history. Fills its parent and scrolls on its own,
 * so the comment composer can sit pinned above it.
 */
export function TaskActivity({ taskId }: { taskId: number }) {
  const { data, isPending, isError } = useTaskActivityQuery(taskId);
  const listRef = useRef<HTMLOListElement>(null);
  const [filter, setFilter] = useLocalStorage<ActivityFilter>(
    "aycorn.taskPage.activityFilter",
    "all",
  );

  // The server sends the timeline oldest first.
  const newestFirst = data ? [...data].reverse() : [];
  const visible = newestFirst.filter((entry) =>
    filter === "all"
      ? true
      : filter === "comments"
        ? entry.Kind === "comment"
        : entry.Kind !== "comment",
  );

  // Bring a newly posted comment (the top of the list) into view: the composer
  // stays put above the scrolling timeline, which may be scrolled down past it.
  // A comment posted while showing only history switches to "all" so it shows.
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
      setFilter((current) => (current === "history" ? "all" : current));
      requestAnimationFrame(() =>
        listRef.current?.firstElementChild?.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        }),
      );
    }
  }, [latestCommentId, setFilter]);

  return (
    <section
      aria-label="Activity"
      className="flex-1 min-h-0 flex flex-col"
    >
      <div className="shrink-0 px-5 pt-2 pb-3">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={filter}
          onValueChange={(value) => {
            if (value) setFilter(value as ActivityFilter);
          }}
          aria-label="Filter activity"
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          <ToggleGroupItem value="comments">Comments</ToggleGroupItem>
          <ToggleGroupItem value="history">History</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-5">
        {isPending ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : isError ? (
          <p className="text-sm text-muted-foreground">Couldn't load activity.</p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyMessage[filter]}</p>
        ) : (
          <ol ref={listRef} className="flex flex-col">
            {visible.map((entry) =>
              entry.Kind === "comment" ? (
                <CommentCard key={entry.ID} comment={entry} />
              ) : (
                <ActivityEventRow key={entry.ID} entry={entry} />
              ),
            )}
          </ol>
        )}
      </div>
    </section>
  );
}
