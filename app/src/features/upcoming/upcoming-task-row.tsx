import type { Stage, TaskWithProject, Project } from "@/types/types";
import { ProjectProvider } from "@/contexts/project/ProjectProvider";
import { TaskRow } from "@/features/task/task-row";

type Props = {
  task: TaskWithProject;
  stageById: Record<number, Stage>;
  project?: Project;
};

/** A task row on /upcoming: the shared TaskRow inside its own project. */
export function UpcomingTaskRow({ task, stageById, project }: Props) {
  return (
    <ProjectProvider defaultState={project}>
      <TaskRow
        task={task}
        stage={stageById[task.Stage]}
        projectName={project?.Name}
        showChecklist
      />
    </ProjectProvider>
  );
}
