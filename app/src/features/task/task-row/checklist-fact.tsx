import { ChevronRightIcon, LandPlotIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * Where a task lives: "Project › Checklist" across projects, or just the
 * checklist inside one (omit `projectName`). Each part ellipsizes on its own,
 * the project first, and the tooltip always shows the full path.
 */
export function ChecklistFact({
  projectName,
  checklistName,
  projectClassName,
  className,
}: {
  projectName?: string;
  checklistName: string;
  /** Lets a responsive row hide the project part first. */
  projectClassName?: string;
  className?: string;
}) {
  const checklist = checklistName || "Untitled Checklist";
  const fullPath = projectName ? `${projectName} › ${checklist}` : checklist;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn(
            "inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground",
            className,
          )}
        >
          <LandPlotIcon className="size-3.5 shrink-0" />
          {projectName && (
            <span
              className={cn(
                "inline-flex min-w-0 shrink-[2] items-center gap-1.5",
                projectClassName,
              )}
            >
              <span className="truncate text-muted-foreground/70">
                {projectName}
              </span>
              <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground/70" />
            </span>
          )}
          <span className="min-w-0 truncate">{checklist}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{fullPath}</TooltipContent>
    </Tooltip>
  );
}
