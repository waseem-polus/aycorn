import type { MultiSelectOptionGroup } from "@/components/ui/multi-select-combobox";
import { PRESENCE_OPERATORS } from "@/features/task-filters/conditions/condition-operators";
import {
  operatorCopy,
  type PropertyMeta,
} from "@/features/task-filters/conditions/condition-properties";
import type { OperatorKey } from "@/features/task-filters/conditions/condition-types";

/** A property's operators: comparisons, then presence checks after a separator (two unlabelled groups). */
export const operatorOptionGroups = (
  meta: PropertyMeta | null,
): MultiSelectOptionGroup[] => {
  const operators = meta?.operators ?? [];
  const toOption = (key: OperatorKey) => ({ key, ...operatorCopy(meta!, key) });
  return [
    {
      label: "",
      options: operators
        .filter((o) => !PRESENCE_OPERATORS.includes(o))
        .map(toOption),
    },
    {
      label: "",
      options: operators
        .filter((o) => PRESENCE_OPERATORS.includes(o))
        .map(toOption),
    },
  ].filter((g) => g.options.length > 0);
};
