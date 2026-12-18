import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";
import type { RelatedTask } from "@/types/types";

/** Where the linked task lives, as /upcoming's rows show it: "Project › Checklist". */
export function LinkedTaskLocation({ task }: { task: RelatedTask }) {
  const { data: projects = [] } = useAllProjectsQuery();
  const project = projects.find((p) => p.ID === task.ProjectID);
  const projectName = task.ProjectName || "Untitled Project";
  // A project's only checklist adds nothing to its name.
  const checklistName =
    (project?.ChecklistCount ?? 2) > 1 ? task.ChecklistName : undefined;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="flex min-w-0">
          <ChecklistFact
            projectName={projectName}
            checklistName={checklistName}
            className="max-w-full"
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {checklistName === undefined
          ? projectName
          : `${projectName} › ${checklistName || "Untitled Checklist"}`}
      </TooltipContent>
    </Tooltip>
  );
}
