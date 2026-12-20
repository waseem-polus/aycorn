import { useEffect, useMemo, useState } from "react";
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
import { useAllProjectsMutation } from "@/queries/useAllProjectsMutation";
import { useProjectFoldersQuery } from "@/features/projects/queries/useProjectFoldersQuery";
import { useProjectFolderMutation } from "@/features/projects/queries/useProjectFolderMutation";
import { ProjectCard } from "@/features/projects/project-card";
import { ProjectFolderSection } from "@/features/projects/project-folder-section";
import { ProjectsBulkActionsToolbar } from "@/features/projects/projects-bulk-actions-toolbar";
import type { ArchiveFilter } from "@/features/projects/projects-page/archive-filter-select";
import { DraggableProjectCard } from "@/features/projects/projects-page/draggable-project-card";
import { ProjectDragHandle } from "@/features/projects/projects-page/project-drag-handle";
import { ProjectsToolbar } from "@/features/projects/projects-page/projects-toolbar";
import { ReorderBar } from "@/features/projects/projects-page/reorder-bar";
import { useIsMobile } from "@/hooks/useMobile";
import { useAnimatedListShift } from "@/features/projects/hooks/useAnimatedListShift";
import { useFolderCollapse } from "@/features/projects/hooks/useFolderCollapse";
import { useProjectsPageCommands } from "@/features/projects/hooks/useProjectsPageCommands";
import { useSharedSelection } from "@/hooks/useSelection";
import { bulkResultToast } from "@/features/workflows/shared/bulk-result-toast";
import type { Project, ProjectFolder } from "@/types/types";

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

  // On a phone the grips are hidden until asked for; desktop always has them.
  const isMobile = useIsMobile();
  const [reorderMode, setReorderMode] = useState(false);
  const reordering = isMobile && reorderMode;

  const { data: projects = [], isFetching: projectsFetching } =
    useAllProjectsQuery(archivedView);
  const { data: folders = [], isFetching: foldersFetching } =
    useProjectFoldersQuery();
  const { bulkSetFolder } = useAllProjectsMutation();
  const { createFolder, reorderFolders } = useProjectFolderMutation();
  const { wrapDragStart, wrapDragEnd } = useSharedSelection();
  const {
    isCollapsed,
    toggle: toggleFolderCollapsed,
    collapseIds,
    expandIds,
  } = useFolderCollapse();

  const [orderedFolders, setOrderedFolders] = useState<ProjectFolder[]>([]);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<number | null>(null);
  // projectId -> optimistic folder while a (single or bulk) move is in flight.
  const [pendingFolderMoves, setPendingFolderMoves] = useState<
    Record<number, number>
  >({});
  const reduceMotion = useReducedMotion();
  const { listRef, animateShift } = useAnimatedListShift();

  useEffect(() => {
    setOrderedFolders(folders);
  }, [folders]);

  const sensors = useSensors(
    useSensor(ScrollSafePointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const projectsByFolder = useMemo(() => {
    const map = new Map<number, Project[]>();
    for (const project of projects) {
      const folder = pendingFolderMoves[project.ID] ?? project.Folder;
      const bucket = map.get(folder) ?? [];
      bucket.push(project);
      map.set(folder, bucket);
    }
    return map;
  }, [projects, pendingFolderMoves]);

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

  const clearPendingMoves = (ids: number[]) =>
    setPendingFolderMoves((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });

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
      reorderFolders.mutate(
        orderedFolders.map((f) => f.ID),
        {
          onError: () => {
            setOrderedFolders(folders);
            toast.error("Failed to reorder categories.");
          },
        },
      );
    } else if (activeId.startsWith("proj-") && overId.startsWith("folder-")) {
      const projectId = parseInt(activeId.slice(5));
      const newFolderId = parseInt(overId.slice(7));
      const project = projects.find((p) => p.ID === projectId);
      if (!project || project.Folder === newFolderId) {
        return;
      }

      animateShift();
      setPendingFolderMoves((prev) => ({ ...prev, [projectId]: newFolderId }));
      bulkSetFolder.mutate(
        { ids: [projectId], folder: newFolderId },
        {
          onSettled: () => clearPendingMoves([projectId]),
          onError: () => toast.error("Failed to move project."),
        },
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
      .map((id) => parseInt(id.slice(5)))
      .filter((pid) => {
        const p = projects.find((x) => x.ID === pid);
        return p !== undefined && p.Folder !== newFolderId;
      });

    if (projectIds.length === 0) {
      return;
    }

    animateShift();
    setPendingFolderMoves((prev) => {
      const next = { ...prev };
      for (const pid of projectIds) next[pid] = newFolderId;
      return next;
    });
    bulkSetFolder.mutate(
      { ids: projectIds, folder: newFolderId },
      {
        onSuccess: (result) =>
          bulkResultToast(
            result,
            `Moved ${result.success} project${result.success !== 1 ? "s" : ""}.`,
          ),
        onError: () => toast.error("Failed to move projects."),
        onSettled: () => clearPendingMoves(projectIds),
      },
    );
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

  // The reorder bar takes the search field's place, so a search left on would
  // hide folders with no way to see why.
  const startReordering = () => {
    setSearch("");
    setReorderMode(true);
  };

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
    onReorder: isMobile && !reordering ? startReordering : undefined,
    visibleFolderIds,
    emptyFolderIds,
    nonEmptyFolderIds,
    collapseFolders: collapseIds,
    expandFolders: expandIds,
  });

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {reordering ? (
        <ReorderBar
          onDone={() => setReorderMode(false)}
          dragging={activeDragId !== null}
        />
      ) : (
        <ProjectsToolbar
          search={search}
          onSearchChange={setSearch}
          count={search ? totalFilteredCount : projects.length}
          archiveFilter={archiveFilter}
          onArchiveFilterChange={setArchiveFilter}
          onCreateFolder={handleCreateFolder}
          creatingFolder={createFolder.isPending}
        />
      )}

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
              className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto"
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
                    reordering={reordering}
                    onReorder={startReordering}
                    renderProjectCard={(project) => (
                      <DraggableProjectCard
                        key={project.ID}
                        project={project}
                        folders={orderedFolders}
                        reordering={reordering}
                        onReorder={startReordering}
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
                    reordering={reordering}
                    dragHandle={<ProjectDragHandle />}
                  />
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <ProjectsBulkActionsToolbar
        projects={projects}
        folders={orderedFolders}
        archivedView={archivedView}
      />
    </div>
  );
}
