import { GripVertical } from "lucide-react";

type Props = {
  onTouchStart?: React.TouchEventHandler;
};

/** A project card's grip, for touch screens wider than a phone. */
export function ProjectDragHandle({ onTouchStart }: Props) {
  return (
    <button
      type="button"
      data-drag-handle=""
      aria-label="Drag to move to another category"
      onTouchStart={onTouchStart}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      style={{ touchAction: "none" }}
      className="hidden pointer-coarse:flex cursor-grab items-center justify-center text-muted-foreground p-1 rounded hover:bg-accent"
    >
      <GripVertical className="size-4" />
    </button>
  );
}
