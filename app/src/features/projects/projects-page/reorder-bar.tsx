import { useHotkey } from "@tanstack/react-hotkeys";
import { Button } from "@/components/ui/button";

type Props = {
  onDone: () => void;
  /** While dragging, Escape cancels the drag instead. */
  dragging: boolean;
};

/** Replaces the projects toolbar on a phone while the drag handles are showing. */
export function ReorderBar({ onDone, dragging }: Props) {
  useHotkey("Escape", onDone, { enabled: !dragging });

  return (
    <div className="flex min-h-12 items-center gap-3">
      <p className="min-w-0 flex-1 text-sm text-muted-foreground" role="status">
        Drag to reorder categories or move projects between them.
      </p>
      <Button className="h-11 px-5" onClick={onDone}>
        Done
      </Button>
    </div>
  );
}
