import { useCallback, useMemo, useState } from "react";
import { TaskDrawerContext } from "@/features/task/task-drawer/task-drawer-context";
import { TaskDrawerHost } from "@/features/task/task-drawer/task-drawer-host";

type Request = { taskId: number; nonce: number };

/**
 * Owns the app-wide task side drawer, which any surface can open by task id
 * (`useTaskDrawer().openTask`) — including surfaces with no project context of
 * their own, like the full task page.
 */
export function TaskDrawerProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);

  // Each request gets a fresh nonce, so the host remounts the drawer open even
  // when the same task is requested again after being closed.
  const openTask = useCallback(
    (taskId: number) =>
      setRequest((prev) => ({ taskId, nonce: (prev?.nonce ?? 0) + 1 })),
    [],
  );

  const value = useMemo(() => ({ openTask }), [openTask]);

  return (
    <TaskDrawerContext.Provider value={value}>
      {children}
      {request && (
        <TaskDrawerHost key={request.nonce} taskId={request.taskId} />
      )}
    </TaskDrawerContext.Provider>
  );
}
