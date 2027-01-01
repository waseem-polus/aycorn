import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronRight, GripVertical } from "lucide-react";
import { folderName } from "@/features/projects/folder-name";
import { ReorderProjectRow } from "@/features/projects/projects-page/reorder-drawer/reorder-project-row";
import { cn } from "@/lib/utils";
import type { Project, ProjectFolder } from "@/types/types";

type Props = {
  folder: ProjectFolder;
  projects: Project[];
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** A dragged project would land here. */
  isDropTarget: boolean;
};

/** One category in the reorder drawer: [chevron] name (count) [grip], then its projects. */
export function ReorderFolderSection({
  folder,
  projects,
  collapsed,
  onToggleCollapsed,
  isDropTarget,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `folder-${folder.ID}`,
    // The drawer glides rows after a drop; dnd-kit's own would double it.
    animateLayoutChanges: () => false,
  });
  const reduceMotion = useReducedMotion();

  return (
    <li
      ref={setNodeRef}
      data-task-card=""
      data-folder-section=""
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative rounded-md border border-transparent bg-popover",
        isDragging && "z-10 border-border shadow-lg",
        isDropTarget && "border-primary/40 bg-accent",
      )}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 text-left text-sm font-medium hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
          aria-expanded={!collapsed}
          onClick={onToggleCollapsed}
        >
          <ChevronRight
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              !collapsed && "rotate-90",
            )}
          />
          <span className="truncate">{folderName(folder)}</span>
          <span className="font-normal text-muted-foreground">
            ({projects.length})
          </span>
        </button>
        <button
          ref={setActivatorNodeRef}
          type="button"
          data-drag-handle=""
          style={{ touchAction: "none" }}
          aria-label={`Reorder ${folderName(folder)}`}
          className="flex size-11 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && projects.length > 0 && (
          <motion.div
            key="projects"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
              ease: "easeInOut",
            }}
            className="overflow-hidden"
          >
            <ul aria-label={`${folderName(folder)} projects`} className="pl-6">
              {projects.map((project) => (
                <li key={project.ID}>
                  <ReorderProjectRow project={project} />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
