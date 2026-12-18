import type { Value } from "platejs";
import { DescriptionBody } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-description/description-body";
import { LinkedTaskField } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-field";

/**
 * The linked task's body, for reading only. Set as a quotation (a rule down the
 * side, smaller muted text) so it doesn't pass for one of the fields above it:
 * no box, no text cursor, no placeholder.
 */
export function LinkedTaskDescription({
  body,
}: {
  /** Undefined while it loads. */
  body: Value | undefined;
}) {
  return (
    <LinkedTaskField label="Description">
      <DescriptionBody body={body} />
    </LinkedTaskField>
  );
}
