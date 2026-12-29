import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { OctagonMinusIcon } from "lucide-react";
import { SegmentMeter } from "@/features/task/relationships/link-tokens";
import { blockerWords } from "@/features/task/relationships/link-token-styles";
import { UNRESOLVED_TEXT } from "@/features/task/relationships/progress-colors";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import { StageFact } from "@/features/task/task-row/stage-fact";
import type { TaskRelationship } from "@/types/types";

/**
 * Progress of a task's blockers and subtasks. Each card shows only
 * when the task has that kind of link; a lone card spans the full width.
 */
export function TaskLinkSections({
  taskId,
  onOpenLinks,
  className,
}: {
  taskId: number;
  /** Opens the task's links. Omit to only show the progress. */
  onOpenLinks?: () => void;
  className?: string;
}) {
  const blockers = useRelationshipProgress(taskId, "blocking");
  const subtasks = useRelationshipProgress(taskId, "subtask");

  const { data } = useTaskRelationshipsQuery(taskId);
  const showBlockers = !!blockers?.type && blockers.total > 0;
  const showSubtasks = !!subtasks?.type && subtasks.total > 0;
  if (!showBlockers && !showSubtasks) return null;

  const linked = (behavior: "blocking" | "subtask") =>
    data?.filter((rel) => rel.Type.Behavior === behavior && rel.Direction === "to") ?? [];
  const openBlockers = linked("blocking").filter((rel) => !rel.Other.IsDone);
  const resolved = linked("blocking").filter((rel) => rel.Other.IsDone);
  const remaining = linked("subtask").filter((rel) => !rel.Other.IsDone);

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {showBlockers && (
        <section className="flex flex-col gap-2">
          <Heading onOpen={onOpenLinks}>
            <span className={cn("flex items-center gap-1.5", openBlockers.length > 0 && UNRESOLVED_TEXT)}>
              <OctagonMinusIcon className="size-4" />
              {openBlockers.length > 0 ? blockerWords(openBlockers.length) : "No open blockers"}
            </span>
          </Heading>
          {openBlockers.map((rel) => (
            <LinkedRow key={rel.ID} relationship={rel} className="bg-destructive/10" />
          ))}
          {resolved.length > 0 && (
            <span className="truncate text-xs text-muted-foreground">
              {resolved.length} resolved: {resolved.map((rel) => rel.Other.Name).join(", ")}
            </span>
          )}
        </section>
      )}
      {showSubtasks && (
        <section className="flex flex-col gap-2">
          <Heading onOpen={onOpenLinks} aside={remaining.length ? `${remaining.length} left` : "All done"}>
            Subtasks {subtasks.done}/{subtasks.total}
          </Heading>
          <SegmentMeter done={subtasks.done} total={subtasks.total} className="h-2 w-full gap-0.5" />
          {remaining.slice(0, 4).map((rel) => (
            <LinkedRow key={rel.ID} relationship={rel} className="border-b border-border rounded-none px-0" />
          ))}
          <span className="text-xs text-muted-foreground">
            {remaining.length > 4 && `+${remaining.length - 4} more · `}
            {subtasks.done} done
          </span>
        </section>
      )}
    </div>
  );
}

function Heading({
  children,
  aside,
  onOpen,
}: {
  children: ReactNode;
  aside?: string;
  onOpen?: () => void;
}) {
  const Tag = onOpen ? "button" : "div";
  return (
    <Tag
      type={onOpen && "button"}
      onClick={onOpen}
      className={cn(
        "flex w-full items-center justify-between rounded-sm text-sm font-semibold tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 max-md:min-h-11",
        onOpen && "cursor-pointer",
      )}
    >
      {children}
      {aside && <span className="text-xs font-normal text-muted-foreground">{aside}</span>}
    </Tag>
  );
}

function LinkedRow({
  relationship,
  className,
}: {
  relationship: TaskRelationship;
  className?: string;
}) {
  return (
    <span className={cn("flex min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-sm", className)}>
      <span className="truncate">{relationship.Other.Name}</span>
      <StageFact stage={relationship.Other.Stage} />
    </span>
  );
}
