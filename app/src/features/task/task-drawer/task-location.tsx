import { useContext } from "react";
import { Link, useMatch } from "@tanstack/react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
import { useEnclosingTaskDrawer } from "@/features/task/task-drawer/enclosing-task-drawer-context";

/**
 * Where the open task lives, shown as the task rows show it: just the
 * checklist on the task's own project page, "Project › Checklist" anywhere
 * else (or just the project when it has a single checklist). Away from the
 * project, the label links to it, closing the drawer on the way.
 */
export function TaskLocation() {
  const { state: task } = useContext(TaskContext);
  const { Project, Checklists } = useContext(ProjectContext);
  const enclosingDrawer = useEnclosingTaskDrawer();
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

  const fact = (
    <ChecklistFact projectName={projectName} checklistName={checklistName} />
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {inOwnProject || !Project.ID ? (
          <span className="mr-1 inline-flex min-w-0 max-w-full">{fact}</span>
        ) : (
          <Link
            to="/project/$projectId"
            params={{ projectId: String(Project.ID) }}
            // Closing commits any pending title/body edits first.
            onClick={() => enclosingDrawer?.close()}
            className="mr-1 inline-flex min-w-0 max-w-full rounded-sm hover:underline hover:decoration-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {fact}
          </Link>
        )}
      </TooltipTrigger>
      <TooltipContent>
        {[projectName, checklistName].filter(Boolean).join(" › ")}
      </TooltipContent>
    </Tooltip>
  );
}
