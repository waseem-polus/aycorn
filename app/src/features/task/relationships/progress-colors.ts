// The colors of subtask progress and blocked status, shared by every display of
// them. They are the colors of the system relationship types (see
// BEHAVIOR_COLOR): the subtask color is done, the blocking color is an
// unresolved blocker, and open subtasks are just the empty track.

import { BEHAVIOR_COLOR } from "@/features/relationship-types/behavior-constants";
import {
  stageProgressClass,
  stageStrokeClass,
} from "@/features/stage/stage-palette";

export const DONE_FILL = stageProgressClass(BEHAVIOR_COLOR.subtask);
export const UNRESOLVED_FILL = stageProgressClass(BEHAVIOR_COLOR.blocking);

/** What's left to do. Translucent, so it shows on hover and accent fills too. */
export const TRACK_FILL = "bg-muted-foreground/25";
export const TRACK_STROKE = "stroke-muted-foreground/25";

export const UNRESOLVED_ICON = stageStrokeClass(BEHAVIOR_COLOR.blocking);
/** For the badge and strip that count unresolved blockers. */
export const UNRESOLVED_TINT =
  "border-destructive/40 bg-destructive/10 text-destructive";

// The palette has no ring or plain-text shade, so these two are written out to
// match the colors above.
export const DONE_STROKE = "stroke-emerald-400 dark:stroke-emerald-400/70";
export const UNRESOLVED_TEXT = "text-red-500 dark:text-red-400";
