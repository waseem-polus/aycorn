import { useContext, useEffect } from "react";
import { ProjectProvider } from "@/contexts/project/ProjectProvider";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskProvider } from "@/contexts/task/TaskProvider";
import TaskEditorDrawer from "@/features/task/task-editor-drawer";
import { useTaskQuery } from "@/queries/useTaskQuery";
import { useProjectDetailsQuery } from "@/queries/useProjectDetailsQuery";
import type { TaskWithProject } from "@/types/types";

/**
 * Loads a task and its project, then shows it in a `TaskEditorDrawer` that
 * starts open. Mounted fresh per request by `TaskDrawerProvider`.
 */
export function TaskDrawerHost({
  taskId,
  seed,
}: {
  taskId: number;
  /** The caller's copy of the task — what the user just clicked, so fresh. */
  seed?: TaskWithProject;
}) {
  // A seeded request never needs the fetch.
  const { data, isFetching } = useTaskQuery(seed ? 0 : taskId);
  const task = seed ?? data;

  // TaskProvider seeds once, so wait out a refetch rather than seeding it with
  // a stale cached copy.
  if (!task || (!seed && isFetching)) return null;

  return (
    <ProjectProvider>
      <TaskProvider defaultState={task}>
        <ProjectLoadedDrawer task={task} />
      </TaskProvider>
    </ProjectProvider>
  );
}

function ProjectLoadedDrawer({ task }: { task: TaskWithProject }) {
  const { Project, SetProject, SetWorkflow, SetStages, SetChecklists, SetTasks } =
    useContext(ProjectContext);
  const { data } = useProjectDetailsQuery(task.ProjectID, "", true);

  useEffect(() => {
    if (!data) return;
    SetTasks(data.Tasks);
    SetChecklists(data.Checklists);
    SetProject(data.Project);
    SetWorkflow(data.Workflow);
    SetStages(data.Stages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // The drawer reads the task's stage from the project's stages on first
  // render, so wait until the project is in context.
  if (Project.ID !== task.ProjectID) return null;

  return <TaskEditorDrawer defaultOpen />;
}
