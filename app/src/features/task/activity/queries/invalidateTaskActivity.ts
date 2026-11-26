import { queryClient } from "@/lib/query-client";

/**
 * Activity events are written by database triggers, so any mutation that
 * changes a task or its links can add entries to one or more timelines.
 * Invalidating the prefix only refetches mounted timelines (at most the open
 * task page), so callers don't need to work out which tasks were touched.
 */
export const invalidateTaskActivity = () =>
  queryClient.invalidateQueries({ queryKey: ["taskActivity"] });
