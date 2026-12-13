import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { cn } from "@/lib/utils";
import { useEffect, useState, type ReactNode } from "react";
import { useConditionBuilder } from "@/features/task-filters/conditions/condition-builder-context";
import { NodeActionsMenu } from "@/features/task-filters/conditions/condition-builder/node-actions-menu";
import { OperatorPicker } from "@/features/task-filters/conditions/condition-builder/operator-picker";
import { PropertyPicker } from "@/features/task-filters/conditions/condition-builder/property-picker";
import { ValueEditor } from "@/features/task-filters/conditions/condition-builder/value-editor";
import { OPERATORS } from "@/features/task-filters/conditions/condition-operators";
import { isComplete } from "@/features/task-filters/conditions/condition-tree-ops";
import { STATIC_PROPERTIES } from "@/features/task-filters/conditions/condition-properties";
import type {
  Condition,
  DateSpan,
  StaticPropertyKey,
} from "@/features/task-filters/conditions/condition-types";

const SPAN_OPTIONS: { key: DateSpan; label: string; description: string }[] = [
  {
    key: "any",
    label: "Any part",
    description: "The task's dates overlap the value.",
  },
  {
    key: "entire",
    label: "Entire range",
    description: "All of the task's dates fall in the value.",
  },
];

type OpenPicker = "property" | "operator" | "value" | null;

type Props = {
  condition: Condition;
  handle: ReactNode;
};

/**
 * One condition: [grip] [property] [operator] [⋯] with the value editor
 * beneath. Choosing a property opens the operator, and choosing an operator
 * opens the value editor, so a condition can be built start to finish from
 * the keyboard.
 */
export function ConditionRow({ condition, handle }: Props) {
  const { tree } = useConditionBuilder();
  const { id, property, operator } = condition;
  const [openPicker, setOpenPicker] = useState<OpenPicker>(() =>
    tree.autoOpen?.id === id ? tree.autoOpen.picker : null,
  );

  // A freshly added condition opens its picker once; clear the flag so it
  // doesn't reopen when the row remounts after a move or wrap.
  const { autoOpen, clearAutoOpen } = tree;
  useEffect(() => {
    if (autoOpen?.id === id) clearAutoOpen();
  }, [autoOpen, id, clearAutoOpen]);

  const pickerProps = (picker: Exclude<OpenPicker, null>) => ({
    open: openPicker === picker,
    onOpenChange: (open: boolean) => setOpenPicker(open ? picker : null),
  });

  const needsValue = !!operator && OPERATORS[operator].arity !== "none";
  // Window properties (Time Planned) can require the whole window to match.
  const showSpan =
    needsValue &&
    ["date", "range"].includes(OPERATORS[operator!].arity) &&
    !!property &&
    !!STATIC_PROPERTIES[property as StaticPropertyKey]?.spansRange;
  // In a mobile drawer the value spans the whole row and toggles become selects.
  const inDrawer = useDrawerSubPages() !== null;
  const pending = !!operator && !isComplete(condition) && openPicker === null;

  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-background p-2 shadow-xs">
      <div className="flex items-center gap-1.5">
        {handle}
        <PropertyPicker
          value={property}
          {...pickerProps("property")}
          onSelect={(next) => {
            tree.setProperty(id, next);
            setOpenPicker("operator");
          }}
        />
        <OperatorPicker
          property={property}
          value={operator}
          {...pickerProps("operator")}
          onSelect={(next) => {
            tree.setOperator(id, next);
            setOpenPicker(OPERATORS[next].arity === "none" ? null : "value");
          }}
        />
        <NodeActionsMenu nodeId={id} kind="condition" />
      </div>
      {needsValue && (
        <div
          className={cn(
            "flex flex-col gap-1",
            inDrawer ? "gap-2" : "pr-9.5 pl-6.5",
          )}
        >
          <ValueEditor condition={condition} {...pickerProps("value")} />
          {showSpan && inDrawer && (
            <DrawerSelect
              title="Match dates"
              description="Choose whether part or all of a task's dates must match."
              aria-label="Date span"
              options={SPAN_OPTIONS}
              selected={[condition.span ?? "any"]}
              onSelect={(key) => tree.setSpan(id, key as DateSpan)}
              searchable={false}
              className="self-start px-3"
            >
              <span className="text-muted-foreground">Matches</span>
              {
                SPAN_OPTIONS.find((o) => o.key === (condition.span ?? "any"))
                  ?.label
              }
            </DrawerSelect>
          )}
          {showSpan && !inDrawer && (
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={condition.span ?? "any"}
              onValueChange={(v) => v && tree.setSpan(id, v as DateSpan)}
              aria-label="Date span"
              className="self-start"
            >
              <ToggleGroupItem value="any" className="px-3">
                Any part
              </ToggleGroupItem>
              <ToggleGroupItem value="entire" className="px-3">
                Entire range
              </ToggleGroupItem>
            </ToggleGroup>
          )}
          {pending && (
            <span className="px-1 text-xs text-muted-foreground">
              Not applied until a value is set
            </span>
          )}
        </div>
      )}
    </div>
  );
}
