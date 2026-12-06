import { useCallback, useMemo, useState } from "react";
import { TaskDrawerContext } from "@/features/task/task-drawer/task-drawer-context";
import { TaskDrawerHost } from "@/features/task/task-drawer/task-drawer-host";
import type { TaskWithProject } from "@/types/types";

type Request = { taskId: number; seed?: TaskWithProject; nonce: number };

/**
 * Owns the app-wide task side drawer, which any surface can open by task id
 * (`useTaskDrawer().openTask`). Every existing-task drawer goes through here
 * rather than living inside the row that opened it, so an edit that filters
 * the task out of its list (and unmounts the row) doesn't close the drawer.
 */
export function TaskDrawerProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);

  // Each request gets a fresh nonce, so the host remounts the drawer open even
  // when the same task is requested again after being closed.
  const openTask = useCallback(
    (taskId: number, seed?: TaskWithProject) =>
      setRequest((prev) => ({ taskId, seed, nonce: (prev?.nonce ?? 0) + 1 })),
    [],
  );

  const value = useMemo(() => ({ openTask }), [openTask]);

  return (
    <TaskDrawerContext.Provider value={value}>
      {children}
      {request && (
        <TaskDrawerHost
          key={request.nonce}
          taskId={request.taskId}
          seed={request.seed}
        />
      )}
    </TaskDrawerContext.Provider>
  );
}
