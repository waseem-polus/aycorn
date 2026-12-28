import { useState, type ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * A task row's headline: the title over `checklist`, where the task lives,
 * followed by `signals`, its blockers and subtask badges. It lays its lines
 * on the parent grid's first two rows (subgrid), so the title stays on the
 * top line even with no checklist under it. Hovering the title
 * or the checklist shows one hint with the full name and path.
 *
 * The hint is anchored to the whole headline but opens only over the title
 * and checklist, so it never stacks on the badges' own hints.
 */
export function TaskRowHeadline({
  name,
  projectName,
  checklistName,
  signals,
  checklist,
  className,
}: {
  name: string;
  projectName?: string;
  /** Omit to name only the project. */
  checklistName?: string;
  signals: ReactNode;
  /** Omit to show the title alone. */
  checklist?: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const isEmpty = name === "";
  const fullName = isEmpty ? "Untitled Task" : name;
  const checklistLabel =
    checklistName === undefined ? undefined : checklistName || "Untitled Checklist";
  const path = [projectName, checklistLabel].filter(Boolean).join(" › ");

  const hoverProps = {
    onPointerEnter: () => setOpen(true),
    onPointerLeave: () => setOpen(false),
  };

  return (
    // Only closes come from the trigger (Escape, scroll); opens are ours.
    <Tooltip open={open} onOpenChange={(next) => !next && setOpen(false)}>
      <TooltipTrigger asChild>
        <span
          className={cn(
            // Its two lines sit on the row's two rows.
            "grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-subgrid items-center self-stretch",
            className,
          )}
        >
          <span className="row-start-1 flex min-w-0 items-center">
            <span
              {...hoverProps}
              className={cn(
                "min-w-0 truncate text-sm font-medium",
                isEmpty && "text-muted-foreground italic",
              )}
            >
              {fullName}
            </span>
          </span>
          <span className="row-start-2 flex min-w-0 items-center gap-2">
            {checklist && (
              <span {...hoverProps} className="flex min-w-0 items-center">
                {checklist}
              </span>
            )}
            {signals}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" align="start" className="max-w-md">
        <div className="font-medium">{fullName}</div>
        {checklist && (
          <div className="opacity-70">{path}</div>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
