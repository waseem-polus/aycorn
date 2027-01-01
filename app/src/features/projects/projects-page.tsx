import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  closestCenter,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
  type Over,
} from "@dnd-kit/core";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { toast } from "sonner";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";
import { useProjectFoldersQuery } from "@/features/projects/queries/useProjectFoldersQuery";
import { useProjectFolderMutation } from "@/features/projects/queries/useProjectFolderMutation";
import { ProjectCard } from "@/features/projects/project-card";
import { ProjectFolderSection } from "@/features/projects/project-folder-section";
import { ProjectsBulkActionsToolbar } from "@/features/projects/projects-bulk-actions-toolbar";
import type { ArchiveFilter } from "@/features/projects/projects-page/archive-filter-select";
import { DraggableProjectCard } from "@/features/projects/projects-page/draggable-project-card";
import { ProjectDragHandle } from "@/features/projects/projects-page/project-drag-handle";
import { ProjectsToolbar } from "@/features/projects/projects-page/projects-toolbar";
import { ReorderDrawer } from "@/features/projects/projects-page/reorder-drawer";
import { useProjectArrangement } from "@/features/projects/hooks/useProjectArrangement";
import { useIsMobile } from "@/hooks/useMobile";
import { useAnimatedListShift } from "@/features/projects/hooks/useAnimatedListShift";
import { useFolderCollapse } from "@/features/projects/hooks/useFolderCollapse";
import { useProjectsPageCommands } from "@/features/projects/hooks/useProjectsPageCommands";
import { useSharedSelection } from "@/hooks/useSelection";
import type { Project, ProjectFolder } from "@/types/types";

const NO_FOLDERS: ProjectFolder[] = [];

/**
 * The dragged card flies to its place in the category it's dropped on, or back
 * where it came from, straightening as it lands.
 */
const dropAnimation: DropAnimation = {
  duration: 250,
  easing: "ease",
  sideEffects: (args) => {
    args.dragOverlay.node
      .querySelector("[data-drag-tilt]")
      ?.animate([{}, { rotate: "0deg", opacity: 1 }], {
        duration: 250,
        easing: "ease",
        fill: "forwards",
      });
    return hideDraggedCard(args);
  },
};

const hideDraggedCard = defaultDropAnimationSideEffects({
  styles: { active: { opacity: "0" } },
});

export function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>("open");
  const archivedView = archiveFilter === "archived";

  // A phone reorders in a drawer; desktop drags on the page itself.
  const isMobile = useIsMobile();
  const [reorderOpen, setReorderOpen] = useState(false);

  const { data: projects = [], isFetching: projectsFetching } =
    useAllProjectsQuery(archivedView);
  const { data: folders = NO_FOLDERS, isFetching: foldersFetching } =
    useProjectFoldersQuery();
  const { createFolder } = useProjectFolderMutation();
  const { wrapDragStart, wrapDragEnd } = useSharedSelection();
  const {
    isCollapsed,
    toggle: toggleFolderCollapsed,
    collapseIds,
    expandIds,
  } = useFolderCollapse();

  const { orderedFolders, setOrderedFolders, projectsByFolder, reorder, move } =
    useProjectArrangement(projects, folders);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<number | null>(null);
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

  const filteredByFolder = useMemo(() => {
    if (!search) return projectsByFolder;
    const q = search.toLowerCase();
    const filtered = new Map<number, Project[]>();
    for (const [folderId, folderProjects] of projectsByFolder) {
      const matching = folderProjects.filter((p) =>
        p.Name.toLowerCase().includes(q),
      );
      if (matching.length > 0) filtered.set(folderId, matching);
    }
    return filtered;
  }, [projectsByFolder, search]);

  const handleDragStart = (e: DragStartEvent) => {
    setActiveDragId(String(e.active.id));
  };

  const handleDragOver = (e: DragOverEvent) => {
    const activeId = String(e.active.id);
    const overId = e.over ? String(e.over.id) : null;

    if (
      activeId.startsWith("folder-") &&
      overId?.startsWith("folder-") &&
      activeId !== overId
    ) {
      setOrderedFolders((prev) => {
        const oldIndex = prev.findIndex((f) => `folder-${f.ID}` === activeId);
        const newIndex = prev.findIndex((f) => `folder-${f.ID}` === overId);
        if (oldIndex === -1 || newIndex === -1) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });
    }

    if (overId?.startsWith("folder-") && activeId.startsWith("proj-")) {
      setDragOverFolderId(parseInt(overId.slice(7)));
    } else {
      setDragOverFolderId(null);
    }
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    const activeId = String(active.id);
    setActiveDragId(null);
    setDragOverFolderId(null);

    if (!over) return;

    const overId = String(over.id);

    if (activeId.startsWith("folder-") && overId.startsWith("folder-")) {
      // Already in its new order from dragging over.
      reorder(orderedFolders);
    } else if (activeId.startsWith("proj-") && overId.startsWith("folder-")) {
      move(
        [parseInt(activeId.slice(5))],
        parseInt(overId.slice(7)),
        animateShift,
      );
    }
  };

  // Bulk drag: move every selected project onto the dropped-on folder in one
  // request (no fan-out). Optimistic per the dnd drag-move carve-out.
  const handleBulkMoveToFolder = (ids: Set<string>, over: Over | null) => {
    setActiveDragId(null);
    setDragOverFolderId(null);

    const overId = over ? String(over.id) : null;
    if (!overId?.startsWith("folder-")) {
      return;
    }
    const newFolderId = parseInt(overId.slice(7));
    const projectIds = Array.from(ids)
      .filter((id) => id.startsWith("proj-"))
      .map((id) => parseInt(id.slice(5)));
    move(projectIds, newFolderId, animateShift);
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
    setDragOverFolderId(null);
  };

  const activeDragProject = projects.find(
    (p) => activeDragId === `proj-${p.ID}`,
  );

  const handleCreateFolder = () =>
    createFolder.mutate(undefined, {
      onError: () => toast.error("Failed to create category."),
    });

  const isLoading =
    (projectsFetching && projects.length === 0) ||
    (foldersFetching && folders.length === 0);

  // Archived tab only ever shows folders that actually hold an archived
  // project — an empty folder there is never reachable, so hide it rather
  // than rendering a dead "No projects in this category" placeholder.
  const visibleFolders = orderedFolders.filter((f) => {
    if (search) return filteredByFolder.has(f.ID);
    if (archivedView) return (projectsByFolder.get(f.ID)?.length ?? 0) > 0;
    return true;
  });

  const totalFilteredCount = useMemo(
    () =>
      Array.from(filteredByFolder.values()).reduce((n, ps) => n + ps.length, 0),
    [filteredByFolder],
  );

  const visibleFolderIds = useMemo(
    () => visibleFolders.map((f) => f.ID),
    [visibleFolders],
  );
  const emptyFolderIds = useMemo(
    () =>
      visibleFolders
        .filter((f) => (projectsByFolder.get(f.ID)?.length ?? 0) === 0)
        .map((f) => f.ID),
    [visibleFolders, projectsByFolder],
  );
  const nonEmptyFolderIds = useMemo(
    () =>
      visibleFolders
        .filter((f) => (projectsByFolder.get(f.ID)?.length ?? 0) > 0)
        .map((f) => f.ID),
    [visibleFolders, projectsByFolder],
  );

  useProjectsPageCommands({
    archivedView,
    onShowArchived: (archived) =>
      setArchiveFilter(archived ? "archived" : "open"),
    onCreateFolder: handleCreateFolder,
    onReorder: isMobile ? () => setReorderOpen(true) : undefined,
    visibleFolderIds,
    emptyFolderIds,
    nonEmptyFolderIds,
    collapseFolders: collapseIds,
    expandFolders: expandIds,
  });

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      <ProjectsToolbar
        search={search}
        onSearchChange={setSearch}
        count={search ? totalFilteredCount : projects.length}
        archiveFilter={archiveFilter}
        onArchiveFilterChange={setArchiveFilter}
        onCreateFolder={handleCreateFolder}
        creatingFolder={createFolder.isPending}
      />

      {isLoading ? (
        <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
          Loading projects...
        </div>
      ) : visibleFolders.length === 0 && search ? (
        <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
          No projects match your search.
        </div>
      ) : archivedView && projects.length === 0 ? (
        <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
          No archived projects.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={wrapDragStart(handleDragStart)}
          onDragOver={handleDragOver}
          onDragEnd={wrapDragEnd(handleDragEnd, handleBulkMoveToFolder)}
          onDragCancel={handleDragCancel}
        >
          <SortableContext
            items={orderedFolders.map((f) => `folder-${f.ID}`)}
            strategy={verticalListSortingStrategy}
          >
            <div
              ref={listRef}
              // On a phone it reaches the screen's edge, so the scrollbar
              // clears the cards. Matches `PageContent`'s padding.
              className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto max-md:-mr-3 max-md:pr-3 max-md:sm:-mr-6 max-md:sm:pr-6"
            >
              {orderedFolders.length === 0 ? (
                <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
                  No projects yet.
                </div>
              ) : (
                visibleFolders.map((folder) => (
                  <ProjectFolderSection
                    key={folder.ID}
                    folder={folder}
                    allFolders={orderedFolders}
                    projects={filteredByFolder.get(folder.ID) ?? []}
                    isDropTarget={
                      dragOverFolderId === folder.ID &&
                      activeDragId?.startsWith("proj-") === true
                    }
                    collapsed={isCollapsed(folder.ID)}
                    onToggleCollapsed={() => toggleFolderCollapsed(folder.ID)}
                    archivedView={archivedView}
                    visibleFolderIds={visibleFolderIds}
                    emptyFolderIds={emptyFolderIds}
                    nonEmptyFolderIds={nonEmptyFolderIds}
                    collapseFolders={collapseIds}
                    expandFolders={expandIds}
                    onReorder={() => setReorderOpen(true)}
                    renderProjectCard={(project) => (
                      <DraggableProjectCard
                        key={project.ID}
                        project={project}
                        folders={orderedFolders}
                        onReorder={() => setReorderOpen(true)}
                      />
                    )}
                  />
                ))
              )}
            </div>
          </SortableContext>

          <DragOverlay dropAnimation={reduceMotion ? null : dropAnimation}>
            {activeDragProject ? (
              // The outer box stays straight: dnd-kit measures it to land the
              // card exactly on its place.
              <div className="pointer-events-none">
                <div data-drag-tilt="" className="opacity-90 rotate-1">
                  <ProjectCard
                    project={activeDragProject}
                    folders={orderedFolders}
                    dragHandle={<ProjectDragHandle />}
                  />
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {isMobile && (
        <ReorderDrawer
          open={reorderOpen}
          onOpenChange={setReorderOpen}
          folders={orderedFolders}
          projectsByFolder={projectsByFolder}
          onReorderFolders={reorder}
          onMoveProject={(id, folder, beforeMove) =>
            move([id], folder, beforeMove)
          }
          isCollapsed={isCollapsed}
          onToggleCollapsed={toggleFolderCollapsed}
        />
      )}

      <ProjectsBulkActionsToolbar
        projects={projects}
        folders={orderedFolders}
        archivedView={archivedView}
      />
    </div>
  );
}
