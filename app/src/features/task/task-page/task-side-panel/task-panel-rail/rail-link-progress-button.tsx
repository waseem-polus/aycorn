import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import type { TaskRelationshipType } from "@/types/types";

/**
 * The collapsed rail's take on a link progress card: the relationship type's
 * icon (in the type's color) and done/total.
 */
export function RailLinkProgressButton({
  title,
  doneLabel,
  type,
  progress,
  onOpen,
}: {
  title: string;
  /** e.g. "resolved", used in the tooltip. */
  doneLabel: string;
  type: TaskRelationshipType;
  progress: Pick<RelationshipProgress, "done" | "total">;
  onOpen: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          className="text-muted-foreground flex-col gap-0.5 h-auto py-1.5 px-2"
          aria-label={`${title}: ${progress.done} of ${progress.total} ${doneLabel}`}
          onClick={onOpen}
        >
          <DynamicIcon
            name={type.Icon as IconName}
            className={stageStrokeClass(type.Color)}
            fallback={() => <LinkIcon />}
          />
          <span className="text-[0.65rem] tabular-nums">
            {progress.done}/{progress.total}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        {title} · {progress.done} of {progress.total} {doneLabel}
      </TooltipContent>
    </Tooltip>
  );
}
