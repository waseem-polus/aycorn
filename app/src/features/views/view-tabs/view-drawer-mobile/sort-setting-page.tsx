import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { PlusIcon, TrashIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { DrawerPageStack } from "@/features/drawer-pages/drawer-page-stack";
import type { Board } from "@/features/saved-filters/saved-filter-types";
import { useSortRules } from "@/features/views/sort/useSortRules";
import { SortRuleRowMobile } from "@/features/views/view-tabs/view-drawer-mobile/sort-setting-page/sort-rule-row-mobile";
import { SORT_LABELS } from "@/features/views/view-sorts";
import type { BoardView, SortKey, SortRule } from "@/features/views/view-types";
import { ScrollSafePointerSensor } from "@/utils/dnd-sensors";

type Props = {
  view: BoardView;
  board: Board;
  onChange: (rules: SortRule[]) => void;
  /** Omit where Sort is the drawer's first page (the toolbar's Sort). */
  onBack?: () => void;
};

/** Picking a property: for a new rule, or to change the rule at `index`. */
type Picking = { index: number | null } | null;

/**
 * Sort as a drawer page. With rules: one row each (drag the grip to reorder,
 * tap the property to change it, tap the direction to flip it), with Add sort
 * and Clear all in the header like the other drawers' primary actions. With
 * none — or while picking — the properties as a searchable `DrawerOptionList`. Every change
 * saves at once (see `useSortRules`).
 */
export function SortSettingPage({ view, board, onChange, onBack }: Props) {
  const sort = useSortRules(view, board, onChange);
  const { rules, unused } = sort;
  const [picking, setPicking] = useState<Picking>(null);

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

  const showPicker = rules.length === 0 || picking !== null;
  const replacing = picking?.index ?? null;
  const current = replacing === null ? undefined : rules[replacing];
  // A rule being changed can keep its own property or take an unused one.
  const options = current ? [current.property, ...unused] : unused;

  const pick = (property: SortKey) => {
    if (current && replacing !== null)
      sort.updateRule(replacing, { ...current, property });
    else sort.addRule(property);
    setPicking(null);
  };

  const pickerPage = (
    <>
      <DrawerPageHeader
        title={rules.length === 0 ? "Sort" : "Sort by"}
        description="Pick a property to sort tasks by."
        onBack={picking ? () => setPicking(null) : onBack}
      />
      <DrawerOptionList
        label="Sort properties"
        options={options.map((key) => ({ key, label: SORT_LABELS[key] }))}
        selected={current ? [current.property] : []}
        onSelect={(key) => pick(key as SortKey)}
        searchPlaceholder="Sort by…"
      />
    </>
  );

  const rulesPage = (
    <>
      <DrawerPageHeader
        title="Sort"
        description={`How the ${view.Name} view orders its tasks.`}
        onBack={onBack}
        actions={
          <>
            <DrawerHeaderButton
              label="Clear sort"
              icon={<TrashIcon />}
              count={rules.length}
              disabled={rules.length === 0}
              onClick={sort.clearAll}
            />
            <DrawerHeaderButton
              label="Add sort"
              icon={<PlusIcon />}
              disabled={!sort.canAdd}
              onClick={() => setPicking({ index: null })}
            />
          </>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-3" data-vaul-no-drag>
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
            <div className="flex flex-col gap-2">
              {rules.map((rule, i) => (
                <SortRuleRowMobile
                  key={rule.property}
                  rule={rule}
                  onPickProperty={() => setPicking({ index: i })}
                  onChange={(next) => sort.updateRule(i, next)}
                  onRemove={() => sort.removeRule(i)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </>
  );

  return (
    // Picking a property for a rule stacks over the rules; with no rules yet the picker is the page itself.
    <DrawerPageStack
      pageKey={showPicker ? "picker" : "rules"}
      depth={picking !== null && rules.length > 0 ? 1 : 0}
    >
      {showPicker ? pickerPage : rulesPage}
    </DrawerPageStack>
  );
}
