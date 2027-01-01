import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAllProjectsMutation } from "@/queries/useAllProjectsMutation";
import { useProjectFolderMutation } from "@/features/projects/queries/useProjectFolderMutation";
import { bulkResultToast } from "@/features/workflows/shared/bulk-result-toast";
import type { Project, ProjectFolder } from "@/types/types";

/**
 * Which category each project is in and what order the categories are in,
 * with optimistic updates for both. Shared by the projects page and the phone's
 * reorder drawer, so a drop in either shows in both at once.
 */
export const useProjectArrangement = (
  projects: Project[],
  folders: ProjectFolder[],
) => {
  const { bulkSetFolder } = useAllProjectsMutation();
  const { reorderFolders } = useProjectFolderMutation();

  const [orderedFolders, setOrderedFolders] = useState(folders);
  // Adjusted while rendering, so a refetch never shows the old order first.
  const [fetchedFolders, setFetchedFolders] = useState(folders);
  if (folders !== fetchedFolders) {
    setFetchedFolders(folders);
    setOrderedFolders(folders);
  }
  // projectId -> optimistic folder while a (single or bulk) move is in flight.
  const [pendingFolderMoves, setPendingFolderMoves] = useState<
    Record<number, number>
  >({});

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

  /** Saves `next` as the category order. */
  const reorder = (next: ProjectFolder[]) => {
    setOrderedFolders(next);
    reorderFolders.mutate(
      next.map((f) => f.ID),
      {
        onError: () => {
          setOrderedFolders(folders);
          toast.error("Failed to reorder categories.");
        },
      },
    );
  };

  /**
   * Moves projects to a category in one request, skipping those already there.
   * `beforeMove` runs only if something is about to move.
   */
  const move = (ids: number[], folder: number, beforeMove?: () => void) => {
    const moving = ids.filter((id) => {
      const project = projects.find((p) => p.ID === id);
      return project !== undefined && project.Folder !== folder;
    });
    if (moving.length === 0) return;

    beforeMove?.();
    setPendingFolderMoves((prev) => {
      const next = { ...prev };
      for (const id of moving) next[id] = folder;
      return next;
    });
    const single = moving.length === 1;
    bulkSetFolder.mutate(
      { ids: moving, folder },
      {
        onSuccess: (result) => {
          if (!single) {
            bulkResultToast(
              result,
              `Moved ${result.success} project${result.success !== 1 ? "s" : ""}.`,
            );
          }
        },
        onError: () =>
          toast.error(`Failed to move project${single ? "" : "s"}.`),
        onSettled: () =>
          setPendingFolderMoves((prev) => {
            const next = { ...prev };
            for (const id of moving) delete next[id];
            return next;
          }),
      },
    );
  };

  return { orderedFolders, setOrderedFolders, projectsByFolder, reorder, move };
};
