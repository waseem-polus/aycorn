import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { ListChecksIcon, OctagonMinusIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SegmentMeter } from "@/features/task/relationships/link-tokens";
import { blockerWords } from "@/features/task/relationships/link-token-styles";
import { UNRESOLVED_TEXT } from "@/features/task/relationships/progress-colors";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";
import { LinkedTasksList } from "@/features/task/relationships/linked-tasks-peek/linked-tasks-list";
import type { TaskRelationship } from "@/types/types";

const isOpenBlocker = (rel: TaskRelationship) =>
  rel.Type.Behavior === "blocking" &&
  rel.Direction === "to" &&
  !rel.Other.IsDone;

const isOpenSubtask = (rel: TaskRelationship) =>
  rel.Type.Behavior === "subtask" &&
  rel.Direction === "to" &&
  !rel.Other.IsDone;

/** 12px above and below, as the rows and headings have at the sides. */
const CARD = "flex flex-col gap-2 py-3";
/** Insets the rows so their hover sits inside the card, evenly from its edges. */
const CARD_LIST = "-mb-2 px-1";
/** Content stays 12px in: the list's 4px and the row's 8px. */
const ROW = "rounded-md px-2";
const BLOCKER_ROW = cn(
  ROW,
  "hover:bg-destructive/10 focus-visible:bg-destructive/10 data-[state=open]:bg-destructive/10",
);
const SUBTASK_ROW = cn(
  ROW,
  "hover:bg-accent/50 focus-visible:bg-accent/50 data-[state=open]:bg-accent/50",
);

/** The links list stays put when one of its tasks opens. */
const stayOpen = () => {};

/**
 * A task's open blockers and subtasks, all of them, each a row from the linked
 * tasks popover. A section shows only when the task has that kind of link.
 */
export function TaskLinkSections({
  taskId,
  onOpenLinks,
  className,
}: {
  taskId: number;
  /** Opens the task's links, from a section's heading. */
  onOpenLinks?: () => void;
  className?: string;
}) {
  const blockers = useRelationshipProgress(taskId, "blocking");
  const subtasks = useRelationshipProgress(taskId, "subtask");
  const { data } = useTaskRelationshipsQuery(taskId);

  const showBlockers = !!blockers && blockers.total > 0;
  const showSubtasks = !!subtasks && subtasks.total > 0;
  if (!showBlockers && !showSubtasks) return null;

  const openBlockers = data?.filter(isOpenBlocker).length ?? 0;
  const resolved =
    data?.filter(
      (rel) =>
        rel.Type.Behavior === "blocking" &&
        rel.Direction === "to" &&
        rel.Other.IsDone,
    ) ?? [];
  const resolvedNames = resolved
    .map((rel) => rel.Other.Name || "Untitled Task")
    .join(", ");

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Red while anything blocks, then bordered like the subtasks. */}
      {showBlockers && (
        <section
          className={cn(
            CARD,
            "rounded-lg border",
            openBlockers > 0 && "border-destructive/20 bg-destructive/10",
          )}
        >
          <Heading onOpen={onOpenLinks}>
            <span
              className={cn(
                "flex items-center gap-1.5",
                openBlockers > 0 && UNRESOLVED_TEXT,
              )}
            >
              <OctagonMinusIcon className="size-4" />
              {openBlockers > 0
                ? blockerWords(openBlockers)
                : "No open blockers"}
            </span>
          </Heading>
          {openBlockers > 0 && (
            <div className={CARD_LIST}>
              <LinkedTasksList
                taskId={taskId}
                filter={isOpenBlocker}
                itemClassName={BLOCKER_ROW}
                onLeave={stayOpen}
              />
            </div>
          )}
          {resolved.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={cn(
                    "mx-3 truncate text-xs text-muted-foreground",
                    openBlockers > 0 &&
                      "mt-1 border-t border-destructive/20 pt-2",
                  )}
                >
                  {resolved.length} resolved: {resolvedNames}
                </span>
              </TooltipTrigger>
              <TooltipContent>{resolvedNames}</TooltipContent>
            </Tooltip>
          )}
        </section>
      )}
      {showSubtasks && (
        <section className={cn(CARD, "rounded-lg border")}>
          <Heading
            onOpen={onOpenLinks}
            aside={
              subtasks.done === subtasks.total
                ? "All done"
                : `${subtasks.total - subtasks.done} left`
            }
          >
            <span className="flex items-center gap-1.5">
              <ListChecksIcon className="size-4" />
              Subtasks {subtasks.done}/{subtasks.total}
            </span>
          </Heading>
          <div className="px-3">
            <SegmentMeter
              done={subtasks.done}
              total={subtasks.total}
              className="w-full gap-0.5"
            />
          </div>
          {subtasks.done < subtasks.total && (
            <div className={CARD_LIST}>
              <LinkedTasksList
                taskId={taskId}
                filter={isOpenSubtask}
                itemClassName={SUBTASK_ROW}
                onLeave={stayOpen}
              />
            </div>
          )}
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
        "flex w-full items-center justify-between rounded-md px-3 text-sm font-semibold tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 max-md:-my-3 max-md:min-h-11",
        onOpen && "cursor-pointer",
      )}
    >
      {children}
      {aside && (
        <span className="text-xs font-normal text-muted-foreground">
          {aside}
        </span>
      )}
    </Tag>
  );
}
