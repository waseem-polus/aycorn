import { queryClient } from "@/lib/query-client";
import type {
  BulkResult,
  ProjectDetails,
  Task,
  TaskWithProject,
} from "@/types/types";
import { useMutation } from "@tanstack/react-query";
import {
  isUnchangedBy,
  toWireChanges,
} from "@/features/task/shared/shared-task-type";
import type { Value } from "platejs";
import { toast } from "sonner";
import { invalidateTaskActivity } from "@/features/task/activity/queries/invalidateTaskActivity";
import { SERVER_TASK_FIELDS_KEY } from "@/contexts/task/useSyncServerTaskFields";

const getSaveTaskQuery = (isNewTask: boolean) => {
  const method = isNewTask ? "POST" : "PUT";
  return async (task: Task) => {
    // The body is written exclusively through the dedicated body endpoint
    // (see `updateBody`). The general update PUT must never carry a body —
    // most callers hold a task whose body was never loaded, so including it
    // would clobber the stored body. New-task creation still sends it.
    const { Body, ...rest } = task;
    const payload = isNewTask ? { ...rest, Body: JSON.stringify(Body) } : rest;
    const res = await fetch("/api/task", {
      method: method,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const message = await res.text();
      throw new Error(message || "Failed to save task");
    }
    const result = await res.json();
    // The PUT responds with whether a row was actually updated. A `false` means
    // the id doesn't exist, so the edit was silently dropped — surface it
    // instead of letting the caller believe the save landed.
    if (!isNewTask && result !== true) {
      throw new Error("Task not saved");
    }
    return result;
  };
};

const invalidateQueries = (projectId: number | null) => {
  // A cross-project surface has no single project to target, so every cached
  // project's details could be holding the task we just changed.
  queryClient.invalidateQueries({
    queryKey: projectId === null ? ["projectDetails"] : ["projectDetails", projectId],
  });
  queryClient.invalidateQueries({ queryKey: ["upcomingTasks"] });
  // Every task's link list embeds its linked tasks' name, stage, priority and
  // type (and blocker counts / subtask progress derive from it), so an edit to
  // any task can be stale in any other task's links. Only mounted lists refetch.
  queryClient.invalidateQueries({ queryKey: ["taskRelationships"] });
  queryClient.invalidateQueries({ queryKey: ["allTasksForRelationship"] });
  invalidateTaskActivity();
  // An open task's completion time follows its stage.
  queryClient.invalidateQueries({ queryKey: [SERVER_TASK_FIELDS_KEY] });
};

// /upcoming caches a flat task list per filter combination. Patch every cached
// combination so cross-project surfaces (the upcoming month view's
// drag-to-reschedule) update instantly instead of waiting on the refetch.
const patchUpcomingCaches = (ids: Set<number>, changes: Partial<Task>) => {
  // Never patch `Body` — the PUT drops it for the same reason: most callers hold
  // a task whose body was never loaded (see `getSaveTaskQuery`).
  const safeChanges = { ...changes };
  delete safeChanges.Body;
  const previous = queryClient.getQueriesData<TaskWithProject[]>({
    queryKey: ["upcomingTasks"],
  });
  queryClient.setQueriesData<TaskWithProject[]>(
    { queryKey: ["upcomingTasks"] },
    (old) => old?.map((t) => (ids.has(t.ID) ? { ...t, ...safeChanges } : t)),
  );
  return previous;
};

// The project page caches its details per filter combination
// (["projectDetails", projectId, filters, ...]), so the optimistic writers must
// match by prefix — an exact ["projectDetails", projectId] lookup never hits.
const patchDetailsCaches = (
  projectId: number | null,
  updater: (old: ProjectDetails) => ProjectDetails,
) => {
  const filter = { queryKey: ["projectDetails", projectId] };
  const previous = queryClient.getQueriesData<ProjectDetails>(filter);
  queryClient.setQueriesData<ProjectDetails>(filter, (old) =>
    old ? updater(old) : old,
  );
  return previous;
};

type CacheSnapshot = ReturnType<typeof queryClient.getQueriesData>;

const restoreCaches = (previous: CacheSnapshot | undefined) => {
  previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
};

/** One task's new planned dates in a bulk reschedule. */
export type TaskSchedule = {
  id: number;
  timePlannedStart: string;
  timePlannedEnd: string;
};

/**
 * `projectId` is `null` on cross-project surfaces (/upcoming), where there is no
 * single project-details cache to patch. The `["projectDetails", null]` prefix
 * the optimistic writers build matches no cached query, so it is inert; only
 * the upcoming lists and the invalidation above do real work in that case.
 */
export function useTaskMutation(projectId: number | null) {
  const detailsKey = ["projectDetails", projectId];

  const update = useMutation({
    mutationFn: getSaveTaskQuery(false),
    onMutate: async (task: Task) => {
      await queryClient.cancelQueries({ queryKey: detailsKey });
      await queryClient.cancelQueries({ queryKey: ["upcomingTasks"] });
      const previousUpcoming = patchUpcomingCaches(new Set([task.ID]), task);
      const previous = patchDetailsCaches(projectId, (old) => {
        const oldTask = old.Tasks.find((t) => t.ID === task.ID);
        let checklists = old.Checklists;

        if (oldTask && oldTask.Checklist !== task.Checklist) {
          const isDone = old.Stages.find((s) => s.ID === task.Stage)?.Type === "done";
          checklists = old.Checklists.map((c) => {
            if (c.ID === oldTask.Checklist) {
              const total = c.TotalCount - 1;
              const done = isDone ? c.DoneCount - 1 : c.DoneCount;
              return {
                ...c,
                TotalCount: total,
                DoneCount: done,
                Status: total === 0 ? "unused" : done === total ? "done" : "doing",
                StageCounts: c.StageCounts
                  .map((sc) => sc.StageID === task.Stage ? { ...sc, Count: sc.Count - 1 } : sc)
                  .filter((sc) => sc.Count > 0),
              };
            }
            if (c.ID === task.Checklist) {
              const total = c.TotalCount + 1;
              const done = isDone ? c.DoneCount + 1 : c.DoneCount;
              const existing = c.StageCounts.find((sc) => sc.StageID === task.Stage);
              return {
                ...c,
                TotalCount: total,
                DoneCount: done,
                Status: done === total ? "done" : "doing",
                StageCounts: existing
                  ? c.StageCounts.map((sc) => sc.StageID === task.Stage ? { ...sc, Count: sc.Count + 1 } : sc)
                  : [...c.StageCounts, { StageID: task.Stage, Count: 1 }],
              };
            }
            return c;
          });
        }

        return {
          ...old,
          Tasks: old.Tasks.map((t) => (t.ID === task.ID ? { ...t, ...task } : t)),
          Checklists: checklists,
        };
      });
      return { previous, previousUpcoming };
    },
    onError: (_err, _task, context) => {
      restoreCaches(context?.previous);
      restoreCaches(context?.previousUpcoming);
      toast.error("Failed to save task");
    },
    onSettled: () => invalidateQueries(projectId),
  });
  const create = useMutation({
    mutationFn: getSaveTaskQuery(true),
    onSuccess: () => invalidateQueries(projectId),
    onError: () => toast.error("Failed to create task"),
  });
  const deleteTask = useMutation({
    mutationFn: async (taskId: number) => {
      const res = await fetch(`/api/task/${taskId}`, {
        method: "DELETE",
      });
      return await res.json();
    },
    onSuccess: () => invalidateQueries(projectId),
  });

  const bulkUpdate = useMutation({
    mutationFn: async ({
      tasks,
      changes,
    }: {
      tasks: Task[];
      changes: Partial<Task>;
    }) => {
      const targets = tasks.filter((t) => !isUnchangedBy(t, changes));
      if (targets.length === 0) {
        return { success: 0, failed: 0, skipped: 0 } as BulkResult;
      }
      const res = await fetch(`/api/task/bulk`, {
        method: "PUT",
        body: JSON.stringify({
          ids: targets.map((t) => t.ID),
          changes: toWireChanges(changes),
        }),
      });
      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Failed to update tasks");
      }
      return (await res.json()) as BulkResult;
    },
    onMutate: async ({ tasks, changes }: { tasks: Task[]; changes: Partial<Task> }) => {
      await queryClient.cancelQueries({ queryKey: detailsKey });
      await queryClient.cancelQueries({ queryKey: ["upcomingTasks"] });
      const ids = new Set(tasks.map((t) => t.ID));
      const previousUpcoming = patchUpcomingCaches(ids, changes);
      const previous = patchDetailsCaches(projectId, (old) => ({
        ...old,
        Tasks: old.Tasks.map((t) => (ids.has(t.ID) ? { ...t, ...changes } : t)),
      }));
      return { previous, previousUpcoming };
    },
    onError: (_err, _vars, context) => {
      restoreCaches(context?.previous);
      restoreCaches(context?.previousUpcoming);
    },
    onSettled: () => invalidateQueries(projectId),
  });

  // Drag-move carve-out, like `bulkUpdate`, but each task gets its own dates.
  const bulkSchedule = useMutation({
    mutationFn: async (schedules: TaskSchedule[]) => {
      const res = await fetch(`/api/task/bulk/schedule`, {
        method: "PUT",
        body: JSON.stringify({ tasks: schedules }),
      });
      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Failed to move tasks");
      }
      return (await res.json()) as BulkResult;
    },
    onMutate: async (schedules: TaskSchedule[]) => {
      await queryClient.cancelQueries({ queryKey: detailsKey });
      await queryClient.cancelQueries({ queryKey: ["upcomingTasks"] });
      const byId = new Map(schedules.map((s) => [s.id, s]));
      const reschedule = <T extends Task>(task: T): T => {
        const next = byId.get(task.ID);
        return next
          ? {
              ...task,
              TimePlannedStart: next.timePlannedStart,
              TimePlannedEnd: next.timePlannedEnd,
            }
          : task;
      };
      const previousUpcoming = queryClient.getQueriesData<TaskWithProject[]>({
        queryKey: ["upcomingTasks"],
      });
      queryClient.setQueriesData<TaskWithProject[]>(
        { queryKey: ["upcomingTasks"] },
        (old) => old?.map(reschedule),
      );
      const previous = patchDetailsCaches(projectId, (old) => ({
        ...old,
        Tasks: old.Tasks.map(reschedule),
      }));
      return { previous, previousUpcoming };
    },
    onError: (_err, _vars, context) => {
      restoreCaches(context?.previous);
      restoreCaches(context?.previousUpcoming);
    },
    onSettled: () => invalidateQueries(projectId),
  });

  const updateBody = useMutation({
    mutationFn: async ({ taskId, body }: { taskId: number; body: Value }) => {
      const res = await fetch(`/api/task/body/${taskId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Failed to save task body");
      }
      return await res.json();
    },
    onSuccess: (_data, { taskId, body }) => {
      // Keep the cached body in sync with what we just persisted, without
      // invalidating — invalidation would refetch and flip the editor back to
      // its loading skeleton mid-edit.
      queryClient.setQueryData(["taskBody", taskId], body);
    },
  });

  const bulkDelete = useMutation({
    mutationFn: async (taskIds: number[]) => {
      const res = await fetch(`/api/task/bulk/delete`, {
        method: "POST",
        body: JSON.stringify(taskIds),
      });
      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Failed to delete tasks");
      }
      return (await res.json()) as BulkResult;
    },
    onSuccess: () => invalidateQueries(projectId),
  });

  return {
    update,
    updateBody,
    create,
    deleteTask,
    bulkUpdate,
    bulkDelete,
    bulkSchedule,
  };
}
