import { GripVertical } from "lucide-react";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";

type Props = {
  onTouchStart?: React.TouchEventHandler;
};

/** A project card's grip: in reorder mode on a phone, and on touch screens wider than one. */
export function ProjectDragHandle({ onTouchStart }: Props) {
  const isMobile = useIsMobile();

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
      className={cn(
        "cursor-grab items-center justify-center text-muted-foreground p-1 rounded hover:bg-accent",
        isMobile ? "-mr-3 flex size-11" : "hidden pointer-coarse:flex",
      )}
    >
      <GripVertical className={isMobile ? "size-5" : "size-4"} />
    </button>
  );
}
