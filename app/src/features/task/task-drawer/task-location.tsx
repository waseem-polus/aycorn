import { useContext } from "react";
import { useMatch } from "@tanstack/react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";

/**
 * Where the open task lives, shown as the task rows show it: just the
 * checklist on the task's own project page, "Project › Checklist" anywhere
 * else (or just the project when it has a single checklist).
 */
export function TaskLocation() {
  const { state: task } = useContext(TaskContext);
  const { Project, Checklists } = useContext(ProjectContext);
  const pageProjectId = useMatch({
    from: "/project/$projectId",
    shouldThrow: false,
    select: (match) => match.params.projectId,
  });

  const inOwnProject = pageProjectId === String(Project.ID);
  const projectName = inOwnProject
    ? undefined
    : Project.Name || "Untitled Project";
  // Looked up by id: picking another checklist only changes the task's id.
  const checklist = Checklists.find((c) => c.ID === task.Checklist);
  const checklistName =
    inOwnProject || Checklists.length > 1
      ? (checklist?.Name ?? task.ChecklistName) || "Untitled Checklist"
      : undefined;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="mr-1 inline-flex min-w-0 max-w-full">
          <ChecklistFact
            projectName={projectName}
            checklistName={checklistName}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {[projectName, checklistName].filter(Boolean).join(" › ")}
      </TooltipContent>
    </Tooltip>
  );
}
