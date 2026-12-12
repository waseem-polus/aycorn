import { OctagonMinusIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import { useTaskRelationshipsQuery } from "@/features/task/relationships/queries/useTaskRelationshipsQuery";

/** The unresolved tasks blocking `taskId`, fetched when the hover card opens. */
export function BlockersHoverContent({
  taskId,
  title,
}: {
  taskId: number;
  title: string;
}) {
  const { data, isPending, isError } = useTaskRelationshipsQuery(taskId);
  const blockers = (data ?? []).filter(
    (rel) =>
      rel.Type.Behavior === "blocking" &&
      rel.Direction === "to" &&
      !rel.Other.IsDone,
  );

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium border-b border-border">
        <OctagonMinusIcon className="size-3.5 text-destructive" />
        {title}
      </div>
      {isPending ? (
        <div className="flex flex-col gap-2 p-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : isError ? (
        <p className="px-3 py-2 text-sm text-muted-foreground">
          Couldn't load blockers.
        </p>
      ) : (
        <ul className="flex flex-col py-1">
          {blockers.map((rel) => (
            <li
              key={rel.ID}
              className="flex items-center gap-2 px-3 py-1.5 text-sm"
            >
              <TaskTypeIcon type={rel.Other.Type} />
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="min-w-0 flex-1 truncate">
                    {rel.Other.Name || "Untitled Task"}
                  </span>
                </TooltipTrigger>
                {rel.Other.Name && (
                  <TooltipContent>{rel.Other.Name}</TooltipContent>
                )}
              </Tooltip>
              <WorkflowStageChip stage={rel.Other.Stage} className="shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
