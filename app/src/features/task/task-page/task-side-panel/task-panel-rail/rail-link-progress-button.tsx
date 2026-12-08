import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import { RelationshipProgressCard } from "@/features/task/task-page/task-side-panel/relationship-progress-card";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import type { TaskRelationshipType } from "@/types/types";

/**
 * The rail's take on a link progress card: the relationship type's icon (in
 * the type's color) and done/total. Hovering shows the full card.
 */
export function RailLinkProgressButton({
  title,
  doneLabel,
  openLabel,
  type,
  progress,
  onOpen,
}: {
  title: string;
  /** Segment label for done tasks, e.g. "Resolved". */
  doneLabel: string;
  /** Segment label for open tasks, e.g. "Unresolved". */
  openLabel: string;
  type: TaskRelationshipType;
  progress: Pick<RelationshipProgress, "done" | "total">;
  onOpen: () => void;
}) {
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Button
          variant="ghost"
          className="text-muted-foreground flex-col gap-0.5 h-auto py-1.5 px-2"
          aria-label={`${title}: ${progress.done} of ${progress.total} ${doneLabel.toLowerCase()}`}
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
      </HoverCardTrigger>
      <HoverCardContent side="left" align="start" className="grid w-64 p-0 rounded-lg border-0 bg-transparent shadow-lg">
        <RelationshipProgressCard
          title={title}
          type={type}
          progress={progress}
          doneLabel={doneLabel}
          openLabel={openLabel}
          onOpen={onOpen}
        />
      </HoverCardContent>
    </HoverCard>
  );
}
