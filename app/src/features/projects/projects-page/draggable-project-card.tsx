import type React from "react";
import { useDraggable } from "@dnd-kit/core";
import { ProjectCard } from "@/features/projects/project-card";
import { ProjectDragHandle } from "@/features/projects/projects-page/project-drag-handle";
import { useSharedSelection } from "@/hooks/useSelection";
import type { Project, ProjectFolder } from "@/types/types";

type DragListeners = Record<string, (e: React.SyntheticEvent) => void>;

type Props = {
  project: Project;
  folders: ProjectFolder[];
  /** The page's reorder mode, the only time a phone shows the grip. */
  reordering: boolean;
  onReorder: () => void;
};

export function DraggableProjectCard({
  project,
  folders,
  reordering,
  onReorder,
}: Props) {
  const { getItemProps } = useSharedSelection();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `proj-${project.ID}`,
    data: { type: "project", projectId: project.ID },
  });

  // Desktop drags the whole card; touch drags only the grip handle.
  const { onTouchStart, ...pointerListeners } = (listeners ?? {}) as {
    onTouchStart?: React.TouchEventHandler;
  } & DragListeners;

  const itemProps = getItemProps(`proj-${project.ID}`, {
    listeners: pointerListeners,
  });

  return (
    <ProjectCard
      project={project}
      folders={folders}
      dragRef={setNodeRef}
      dragStyle={{ opacity: isDragging ? 0.4 : 1 }}
      dragAttributes={attributes as unknown as Record<string, unknown>}
      itemProps={itemProps}
      reordering={reordering}
      onReorder={onReorder}
      dragHandle={<ProjectDragHandle onTouchStart={onTouchStart} />}
    />
  );
}
