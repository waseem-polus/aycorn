import type { Value } from "platejs";
import { Skeleton } from "@/components/ui/skeleton";
import { RichEditor } from "@/features/editor/rich-editor";

// An untouched body is nothing but empty paragraphs. Any other block (an
// image, an equation) counts as content even without text.
const isEmptyBody = (body: Value) =>
  body.every(
    (node) =>
      node.type === "p" &&
      !node.listStyleType &&
      node.children.every((child) => "text" in child && child.text === ""),
  );

/** The description's text, a skeleton while it loads, or "None". */
export function DescriptionBody({ body }: { body: Value | undefined }) {
  if (!body) {
    return (
      <div className="flex flex-col gap-2 border-l-2 pl-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }
  if (isEmptyBody(body)) {
    return <p className="text-sm text-muted-foreground italic">None</p>;
  }
  return (
    <div className="border-l-2 pl-4">
      <RichEditor
        readOnly
        initialValue={body}
        className="min-h-0 p-0 pb-0 text-sm text-muted-foreground sm:px-0 [&>*:first-child]:mt-0"
      />
    </div>
  );
}
