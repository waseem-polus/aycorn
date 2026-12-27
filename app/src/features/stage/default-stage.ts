import type { Stage } from "@/types/types";

/**
 * The stage a new task starts in: the workflow's open stage. A task can't be
 * saved without one. 0 only while the stages haven't loaded.
 */
export const getDefaultStageId = (stages: Stage[]) =>
  stages.find((s) => s.Type === "open")?.ID ?? stages[0]?.ID ?? 0;
