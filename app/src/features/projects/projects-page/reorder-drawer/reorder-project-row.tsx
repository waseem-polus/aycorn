import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { ProjectIcon } from "@/features/projects/project-icon";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/types";

type Props = {
  project: Project;
  /** The copy that follows the finger. */
  overlay?: boolean;
};

/** One project in the reorder drawer: [icon] name [grip]. */
export function ReorderProjectRow({ project, overlay = false }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      // The overlay is a second copy, which mustn't take over the row's id.
      id: overlay ? `overlay-${project.ID}` : `proj-${project.ID}`,
    });

  return (
    <div
      ref={setNodeRef}
      data-task-card=""
      // What `useAnimatedListShift` glides; the overlay flies on its own.
      data-project-card=""
      className={cn(
        "flex items-center gap-1 rounded-md",
        isDragging && "opacity-40",
        overlay && "border bg-popover shadow-lg",
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 px-2 text-sm">
        <ProjectIcon project={project} />
        <span className="truncate">{project.Name || "New Project"}</span>
      </span>
      <button
        ref={setActivatorNodeRef}
        type="button"
        data-drag-handle=""
        style={{ touchAction: "none" }}
        aria-label={`Move ${project.Name || "New Project"}`}
        className="flex size-11 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
    </div>
  );
}
