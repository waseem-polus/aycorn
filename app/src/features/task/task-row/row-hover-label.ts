/**
 * A task row is a `group/task-row` whose content queries its own width as
 * the `@container/row`. Text shown only while the row is hovered or holds
 * keyboard focus uses these classes, so every fact reveals in step:
 *
 * - `revealOnRowHover`: the fact labels ("Stage", "Assignee"...). Hidden on
 *   phone-width rows, where facts stack and there is no hover.
 * - `revealHintOnRowHover`: the empty-field hints ("Unassigned",
 *   "Unscheduled"). The first thing dropped on narrow rows.
 */
export const revealOnRowHover =
  "hidden @2xl/row:group-hover/task-row:inline @2xl/row:group-focus-within/task-row:inline";

export const revealHintOnRowHover =
  "hidden @4xl/row:group-hover/task-row:inline @4xl/row:group-focus-within/task-row:inline";
