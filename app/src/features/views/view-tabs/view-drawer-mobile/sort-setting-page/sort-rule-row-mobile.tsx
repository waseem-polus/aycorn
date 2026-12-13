import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SORT_LABELS } from "@/features/views/view-sorts";
import type { SortRule } from "@/features/views/view-types";
import { cn } from "@/lib/utils";

type Props = {
  rule: SortRule;
  /** Opens the property list to change this rule's property. */
  onPickProperty: () => void;
  onChange: (rule: SortRule) => void;
  onRemove: () => void;
};

/**
 * One sort rule in the mobile drawer: a drag grip, the property (tap to
 * change it on its own page), the direction (tap to flip — no select to
 * open), and remove. Touch-sized; the grip is the only drag surface.
 */
export function SortRuleRowMobile({
  rule,
  onPickProperty,
  onChange,
  onRemove,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.property });
  const label = SORT_LABELS[rule.property];
  const ascending = rule.direction === "asc";

  return (
    <div
      ref={setNodeRef}
      data-task-card=""
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 rounded-md bg-popover",
        isDragging && "z-10 opacity-80 shadow",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        data-drag-handle=""
        style={{ touchAction: "none" }}
        className="flex h-11 w-8 shrink-0 items-center justify-center rounded text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={`Reorder ${label} sort`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="size-4" />
      </button>

      <Button
        variant="outline"
        className="h-11 min-w-0 flex-1 justify-between font-normal"
        aria-label={`Sort by ${label}, change property`}
        onClick={onPickProperty}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="truncate">{label}</span>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
        <ChevronRightIcon className="text-muted-foreground" />
      </Button>

      <Button
        variant="outline"
        className="h-11 w-32 shrink-0 justify-start font-normal"
        aria-label={`${ascending ? "Ascending" : "Descending"}, tap to flip`}
        onClick={() =>
          onChange({ ...rule, direction: ascending ? "desc" : "asc" })
        }
      >
        {ascending ? <ArrowUpIcon /> : <ArrowDownIcon />}
        {ascending ? "Ascending" : "Descending"}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="size-11 shrink-0 text-muted-foreground"
        aria-label={`Remove ${label} sort`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  );
}
