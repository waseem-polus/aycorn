import { TextIcon } from "lucide-react";
import type { Value } from "platejs";
import { DescriptionBody } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-description/description-body";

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
    <section className="flex flex-col gap-2.5" aria-label="Description">
      <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <TextIcon className="size-4" />
        Description
      </h3>
      <DescriptionBody body={body} />
    </section>
  );
}
