import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OptionCommandList } from "@/components/ui/option-command-list";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { operatorOptionGroups } from "@/features/task-filters/conditions/condition-builder/operator-options";
import { useConditionBuilder } from "@/features/task-filters/conditions/condition-builder-context";
import {
  operatorCopy,
  resolveProperty,
} from "@/features/task-filters/conditions/condition-properties";
import type {
  OperatorKey,
  PropertyKey,
} from "@/features/task-filters/conditions/condition-types";

type Props = {
  property: PropertyKey | null;
  value: OperatorKey | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (operator: OperatorKey) => void;
};

export function OperatorPicker({
  property,
  value,
  open,
  onOpenChange,
  onSelect,
}: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const { linkTypes } = useConditionBuilder();
  const meta = property ? resolveProperty(property, linkTypes) : null;
  const label = meta && value ? operatorCopy(meta, value).label : null;
  const groups = operatorOptionGroups(meta);
  const inDrawer = useDrawerSubPages() !== null;

  if (inDrawer) {
    return (
      <DrawerSelect
        title="Operator"
        description="Pick how the condition compares the property."
        aria-label="Operator"
        groups={groups}
        selected={value ? [value] : []}
        onSelect={(key) => onSelect(key as OperatorKey)}
        searchable={false}
        open={open}
        onOpenChange={onOpenChange}
        disabled={!property}
        className="max-w-[45%] shrink-0 px-3"
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className={label ? "truncate" : "truncate text-muted-foreground"}
            >
              {label ?? "Operator"}
            </span>
          </TooltipTrigger>
          {label && <TooltipContent>{label}</TooltipContent>}
        </Tooltip>
      </DrawerSelect>
    );
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Operator"
          disabled={!property}
          className="min-w-0 flex-1 justify-between font-normal"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className={
                  label ? "truncate" : "truncate text-muted-foreground"
                }
              >
                {label ?? "Operator"}
              </span>
            </TooltipTrigger>
            {label && <TooltipContent>{label}</TooltipContent>}
          </Tooltip>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-0"
        align="start"
        data-vaul-no-drag
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          listRef.current?.focus();
        }}
      >
        <OptionCommandList
          ref={listRef}
          groups={groups}
          selected={value ? [value] : []}
          onSelect={(key) => onSelect(key as OperatorKey)}
          searchable={false}
        />
      </PopoverContent>
    </Popover>
  );
}
