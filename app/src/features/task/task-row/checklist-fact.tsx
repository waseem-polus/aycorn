import { ChevronRightIcon, LandPlotIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Where a task lives: "Project › Checklist" across projects, just the
 * checklist inside one (omit `projectName`), or just the project when it has
 * a single checklist (omit `checklistName`). Each part ellipsizes on its own,
 * the project first. The row's headline hint shows the full path.
 */
export function ChecklistFact({
  projectName,
  checklistName,
  className,
}: {
  projectName?: string;
  checklistName?: string;
  className?: string;
}) {
  const projectOnly = checklistName === undefined;

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground",
        className,
      )}
    >
      <LandPlotIcon className="size-3.5 shrink-0" />
      {projectName &&
        (projectOnly ? (
          <span className="min-w-0 truncate">{projectName}</span>
        ) : (
          <span className="inline-flex min-w-0 shrink-[2] items-center gap-1.5">
            <span className="truncate text-muted-foreground/70">
              {projectName}
            </span>
            <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground/70" />
          </span>
        ))}
      {!projectOnly && (
        <span className="min-w-0 truncate">
          {checklistName || "Untitled Checklist"}
        </span>
      )}
    </span>
  );
}
