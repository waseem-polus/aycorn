import type { ReactNode } from "react";
import { navItemAt } from "@/components/sidebar/nav-items";
import { ProjectIcon } from "@/features/projects/project-icon";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { useWorkflowDetailsQuery } from "@/features/workflows/shared/queries/useWorkflowDetailsQuery";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";
import { useTaskQuery } from "@/queries/useTaskQuery";

const idIn = (pathname: string, pattern: RegExp) =>
  Number(pattern.exec(pathname)?.[1] ?? 0);

/**
 * A page's name from its path, with its icon: the project's or task's own, or
 * a built-in page's from the sidebar.
 * The label is undefined while an entity loads, or if it no longer exists.
 */
export const usePageLabel = (
  pathname: string,
): { label?: string; icon?: ReactNode } => {
  const projectId = idIn(pathname, /^\/project\/(\d+)$/);
  const taskId = idIn(pathname, /^\/task\/(\d+)$/);
  const workflowId = idIn(pathname, /^\/workflow\/(\d+)$/);

  const { data: projects } = useAllProjectsQuery(undefined, {
    enabled: projectId !== 0,
  });
  const { data: task } = useTaskQuery(taskId);
  const { data: workflow } = useWorkflowDetailsQuery(workflowId, {
    enabled: workflowId !== 0,
  });

  if (projectId) {
    const project = projects?.find((p) => p.ID === projectId);
    if (!project) return {};
    return {
      label: project.Name || "New Project",
      icon: <ProjectIcon project={project} />,
    };
  }
  if (taskId) {
    if (!task?.ID) return {};
    return {
      label: task.Name || "Untitled Task",
      icon: <TaskTypeIcon type={task.Type} tooltip={false} />,
    };
  }
  if (workflowId) {
    if (!workflow?.ID) return {};
    return { label: workflow.Name || "Untitled Workflow" };
  }
  if (pathname.startsWith("/project/settings/")) {
    return { label: "Project Settings" };
  }
  const navItem = navItemAt(pathname);
  if (!navItem) return {};
  return { label: navItem.title, icon: <navItem.icon className="size-4" /> };
};
