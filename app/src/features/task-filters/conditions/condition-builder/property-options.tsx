import type { MultiSelectOptionGroup } from "@/components/ui/multi-select-combobox";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { PropertyIcon } from "@/features/task-filters/conditions/condition-builder/property-icon";
import {
  linkPropertyKeys,
  PROPERTY_SECTIONS,
  resolveProperty,
  STATIC_PROPERTIES,
  STATIC_PROPERTY_KEYS,
} from "@/features/task-filters/conditions/condition-properties";
import type { PropertyKey } from "@/features/task-filters/conditions/condition-types";
import type { TaskRelationshipType } from "@/types/types";

/**
 * The properties a condition can filter on, by section, with icons — shared
 * by the desktop property list and the mobile property select.
 */
export const propertyOptionGroups = (
  sources: ConditionOptionSources,
  linkTypes: TaskRelationshipType[],
): MultiSelectOptionGroup[] => {
  // Enum properties need values to pick from; without a source on this
  // surface they aren't offered, nor is anything that requires that source.
  const staticKeys = STATIC_PROPERTY_KEYS.filter((key) => {
    const meta = STATIC_PROPERTIES[key];
    if (meta.valueKind === "enum" && !sources[key]) return false;
    return !meta.requiresSource || !!sources[meta.requiresSource];
  });
  // "Task links" first, then each direction of each relationship type.
  const available: PropertyKey[] = [
    ...staticKeys,
    ...linkPropertyKeys(linkTypes),
  ];

  return PROPERTY_SECTIONS.map((section) => ({
    label: section,
    options: available
      .map((key) => ({ key, meta: resolveProperty(key, linkTypes) }))
      .filter(({ meta }) => meta.section === section)
      .map(({ key, meta }) => ({
        key,
        label: meta.label,
        lead: <PropertyIcon icon={meta.icon} className="size-4 shrink-0" />,
      })),
  })).filter((g) => g.options.length > 0);
};
