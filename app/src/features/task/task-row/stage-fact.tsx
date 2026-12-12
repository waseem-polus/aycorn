import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import type { Stage } from "@/types/types";

/**
 * A task row's stage chip. It never grows past its slot: a long name
 * ellipsizes, and the hint shows it whole.
 */
export function StageFact({ stage }: { stage: Stage }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="flex max-w-full min-w-0">
          <WorkflowStageChip stage={stage} className="max-w-full" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{stage.Name}</TooltipContent>
    </Tooltip>
  );
}
