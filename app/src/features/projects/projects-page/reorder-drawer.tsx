import { useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { useAnimatedListShift } from "@/features/projects/hooks/useAnimatedListShift";
import { ReorderFolderSection } from "@/features/projects/projects-page/reorder-drawer/reorder-folder-section";
import { ReorderProjectRow } from "@/features/projects/projects-page/reorder-drawer/reorder-project-row";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";
import type { Project, ProjectFolder } from "@/types/types";

// A project goes to the category under the finger; categories vary too much in
// height for "nearest center" to feel right. Keyboard drags have no pointer.
const collisionDetection: CollisionDetection = (args) => {
  if (String(args.active.id).startsWith("folder-")) return closestCenter(args);
  const under = pointerWithin(args);
  return under.length > 0 ? under : closestCenter(args);
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: ProjectFolder[];
  projectsByFolder: Map<number, Project[]>;
  onReorderFolders: (folders: ProjectFolder[]) => void;
  /** `beforeMove` runs only if the project is about to change category. */
  onMoveProject: (
    projectId: number,
    folderId: number,
    beforeMove: () => void,
  ) => void;
  isCollapsed: (folderId: number) => boolean;
  onToggleCollapsed: (folderId: number) => void;
};

/**
 * A phone's reorder surface: categories and their projects as compact rows.
 * Drag a category's grip to reorder it, or a project's grip onto another
 * category to move it (Space, arrows, Space from a keyboard).
 */
export function ReorderDrawer({
  open,
  onOpenChange,
  folders,
  projectsByFolder,
  onReorderFolders,
  onMoveProject,
  isCollapsed,
  onToggleCollapsed,
}: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const { listRef, animateShift } = useAnimatedListShift();

  const sensors = useSensors(
    useSensor(ScrollSafePointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const activeProject = [...projectsByFolder.values()]
    .flat()
    .find((p) => `proj-${p.ID}` === activeId);

  const reset = () => {
    setActiveId(null);
    setOverId(null);
  };

  const handleDragOver = ({ over }: DragOverEvent) =>
    setOverId(over ? String(over.id) : null);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    reset();
    if (!over) return;
    const from = String(active.id);
    const to = String(over.id);

    if (from.startsWith("proj-")) {
      onMoveProject(Number(from.slice(5)), Number(to.slice(7)), animateShift);
      return;
    }
    // Glides from where the drag left everything, including a drop back in place.
    animateShift();
    if (from !== to) {
      const ids = folders.map((f) => `folder-${f.ID}`);
      onReorderFolders(arrayMove(folders, ids.indexOf(from), ids.indexOf(to)));
    }
  };

  return (
    <ExpandableDrawer
      open={open}
      onOpenChange={onOpenChange}
      // Escape cancels a drag before it closes the drawer.
      onEscapeKeyDown={(e) => {
        if (activeId) e.preventDefault();
      }}
    >
      <DrawerPageHeader
        title="Reorder"
        description="Drag to reorder categories or move projects between them."
        actions={
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        }
      />
      <div
        ref={listRef}
        className="min-h-0 flex-1 overflow-y-auto p-2"
        data-vaul-no-drag
      >
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={({ active }) => setActiveId(String(active.id))}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={reset}
        >
          <SortableContext
            items={folders.map((f) => `folder-${f.ID}`)}
            strategy={verticalListSortingStrategy}
          >
            <ul aria-label="Categories" className="flex flex-col gap-1">
              {folders.map((folder) => (
                <ReorderFolderSection
                  key={folder.ID}
                  folder={folder}
                  projects={projectsByFolder.get(folder.ID) ?? []}
                  collapsed={isCollapsed(folder.ID)}
                  onToggleCollapsed={() => onToggleCollapsed(folder.ID)}
                  isDropTarget={
                    !!activeProject && overId === `folder-${folder.ID}`
                  }
                />
              ))}
            </ul>
          </SortableContext>

          {/* Outside the drawer, whose transform would offset a fixed overlay. */}
          {createPortal(
            <DragOverlay dropAnimation={reduceMotion ? null : undefined}>
              {activeProject && (
                <ReorderProjectRow project={activeProject} overlay />
              )}
            </DragOverlay>,
            document.body,
          )}
        </DndContext>
      </div>
    </ExpandableDrawer>
  );
}
