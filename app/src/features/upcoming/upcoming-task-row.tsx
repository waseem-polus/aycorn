import type { Stage, TaskWithProject, Project } from "@/types/types";
import { ProjectProvider } from "@/contexts/project/ProjectProvider";
import { TaskRow } from "@/features/task/task-row";

type Props = {
  task: TaskWithProject;
  stageById: Record<number, Stage>;
  project?: Project;
  footer?: React.ReactNode;
};

/**
 * A task row on /upcoming: the shared TaskRow inside its own project, named
 * by project, plus the checklist when the project has more than one.
 */
export function UpcomingTaskRow({
  task,
  stageById,
  project,
  footer,
}: Props) {
  return (
    <ProjectProvider defaultState={project}>
      <TaskRow
        task={task}
        stage={stageById[task.Stage]}
        projectName={project && (project.Name || "Untitled Project")}
        // A project's only checklist adds nothing to its name.
        showChecklist={(project?.ChecklistCount ?? 2) > 1}
        footer={footer}
      />
    </ProjectProvider>
  );
}
