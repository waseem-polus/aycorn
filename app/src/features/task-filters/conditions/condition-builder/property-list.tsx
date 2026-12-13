import { OptionCommandList } from "@/components/ui/option-command-list";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { propertyOptionGroups } from "@/features/task-filters/conditions/condition-builder/property-options";
import type { PropertyKey } from "@/features/task-filters/conditions/condition-types";
import type { TaskRelationshipType } from "@/types/types";

type Props = {
  sources: ConditionOptionSources;
  linkTypes: TaskRelationshipType[];
  selected?: PropertyKey | null;
  onSelect: (property: PropertyKey) => void;
  className?: string;
};

/**
 * The searchable, sectioned list of properties a condition can filter on —
 * inside a condition's property picker, or on its own as the Filter popover's
 * first step when there are no conditions yet.
 */
export function PropertyList({
  sources,
  linkTypes,
  selected,
  onSelect,
  className,
}: Props) {
  const groups = propertyOptionGroups(sources, linkTypes);

  return (
    <OptionCommandList
      groups={groups}
      selected={selected ? [selected] : []}
      onSelect={(key) => onSelect(key as PropertyKey)}
      searchPlaceholder="Search properties…"
      className={className}
    />
  );
}
