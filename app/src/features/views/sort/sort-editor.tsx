import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDownIcon,
  GripVerticalIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OptionCommandList } from "@/components/ui/option-command-list";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Board } from "@/features/saved-filters/saved-filter-types";
import { useSortRules } from "@/features/views/sort/useSortRules";
import { SORT_LABELS } from "@/features/views/view-sorts";
import type {
  BoardView,
  SortDirection,
  SortKey,
  SortRule,
} from "@/features/views/view-types";
import { cn } from "@/lib/utils";

type Props = {
  view: BoardView;
  board: Board;
  /** Called with the whole rule list after every change; the caller saves it. */
  onChange: (rules: SortRule[]) => void;
};

/**
 * Edits a view's sort: an ordered list of property + direction rules. Opened
 * with no rules it's just the property list — picking one adds the first rule
 * and the editor takes over. Clearing every rule keeps the editor, with an
 * empty message, so an open popover doesn't change shape. It sizes itself, so
 * its container should be `w-auto p-0`. Rows reorder by drag or keyboard (focus the grip, Space, arrows, Space). Every
 * change saves at once — there's no Save button. A local copy keeps a
 * reorder in place while the save is in flight.
 */
export function SortEditor({ view, board, onChange }: Props) {
  const sort = useSortRules(view, board, onChange);
  const { rules, unused } = sort;

  // Only a sort that's empty when the editor mounts shows the bare property list.
  const [bare, setBare] = useState(view.Sort.length === 0);

  const addRule = (property: SortKey) => {
    setBare(false);
    sort.addRule(property);
  };

  const sensors = useSensors(
    useSensor(ScrollSafePointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    sort.moveRule(active.id as SortKey, over.id as SortKey);
  };

  if (rules.length === 0 && bare) {
    return <PropertyList options={unused} onPick={addRule} className="w-56" />;
  }

  return (
    <div className="flex w-[26rem] max-w-[calc(100vw-2rem)] flex-col gap-2 p-4">
      {rules.length === 0 && (
        <div className="rounded-md border border-dashed py-3 text-center text-sm text-muted-foreground">
          No sorts. Tasks keep their default order.
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={rules.map((r) => r.property)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-1">
            {rules.map((rule, i) => (
              <SortRuleRow
                key={rule.property}
                rule={rule}
                options={[rule.property, ...unused]}
                onChange={(next) => sort.updateRule(i, next)}
                onRemove={() => sort.removeRule(i)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex items-center justify-between gap-2">
        <PropertyPicker options={unused} onPick={addRule}>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            disabled={!sort.canAdd}
          >
            <PlusIcon />
            Add sort
          </Button>
        </PropertyPicker>
        {rules.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={sort.clearAll}
          >
            Clear all
          </Button>
        )}
      </div>
    </div>
  );
}

function SortRuleRow({
  rule,
  options,
  onChange,
  onRemove,
}: {
  rule: SortRule;
  /** This rule's property and the ones no other rule uses. */
  options: SortKey[];
  onChange: (rule: SortRule) => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.property });

  return (
    <div
      ref={setNodeRef}
      data-task-card=""
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-1.5 rounded-md bg-popover",
        isDragging && "z-10 opacity-80 shadow",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        data-drag-handle=""
        style={{ touchAction: "none" }}
        className="flex h-8 w-5 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
        aria-label={`Reorder ${SORT_LABELS[rule.property]} sort`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="size-4" />
      </button>

      <PropertyPicker
        options={options}
        selected={rule.property}
        onPick={(property) => onChange({ ...rule, property })}
      >
        <Button
          variant="outline"
          size="sm"
          className="min-w-0 flex-1 justify-between font-normal"
        >
          <span className="truncate">{SORT_LABELS[rule.property]}</span>
          <ChevronDownIcon className="text-muted-foreground" />
        </Button>
      </PropertyPicker>

      <Select
        value={rule.direction}
        onValueChange={(direction) =>
          onChange({ ...rule, direction: direction as SortDirection })
        }
      >
        <SelectTrigger size="sm" className="w-32" aria-label="Sort direction">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="asc">Ascending</SelectItem>
          <SelectItem value="desc">Descending</SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={`Remove ${SORT_LABELS[rule.property]} sort`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  );
}

function PropertyPicker({
  options,
  selected,
  onPick,
  children,
}: {
  options: SortKey[];
  selected?: SortKey;
  onPick: (property: SortKey) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-0">
        <PropertyList
          options={options}
          selected={selected}
          onPick={(property) => {
            onPick(property);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/** The searchable list of sort properties, shown alone for an empty sort or inside a picker. */
function PropertyList({
  options,
  selected,
  onPick,
  className,
}: {
  options: SortKey[];
  selected?: SortKey;
  onPick: (property: SortKey) => void;
  className?: string;
}) {
  return (
    <OptionCommandList
      options={options.map((key) => ({ key, label: SORT_LABELS[key] }))}
      selected={selected ? [selected] : []}
      searchPlaceholder="Sort by…"
      onSelect={(key) => onPick(key as SortKey)}
      className={className}
    />
  );
}
