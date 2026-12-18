import { LinkIcon } from "lucide-react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import type { MultiSelectOptionGroup } from "@/components/ui/multi-select-combobox";
import { stageStrokeClass } from "@/features/stage/stage-palette";
import {
  RELATIONSHIP_BEHAVIORS,
  type RelationshipBehavior,
  type TaskRelationship,
  type TaskRelationshipType,
} from "@/types/types";

type Direction = TaskRelationship["Direction"];

export const BEHAVIOR_GROUP_LABEL: Record<RelationshipBehavior, string> = {
  blocking: "Blocking",
  subtask: "Subtask",
  link: "Link",
};

/** A link type plus its direction as one option key, e.g. "3-from". */
export const linkValue = (typeId: number, direction: Direction) =>
  `${typeId}-${direction}`;

export const parseLinkValue = (value: string) => {
  const [typeId, direction] = value.split("-") as [string, Direction];
  return { typeId: Number(typeId), direction };
};

export const relationshipTypeIcon = (type: TaskRelationshipType) => (
  <DynamicIcon
    name={type.Icon as IconName}
    className={stageStrokeClass(type.Color)}
    fallback={() => <LinkIcon className="size-4" />}
  />
);

/** Every link type in both directions, grouped by behavior, for a drawer list. */
export const relationshipTypeOptionGroups = (
  types: TaskRelationshipType[],
): MultiSelectOptionGroup[] =>
  RELATIONSHIP_BEHAVIORS.map((behavior) => ({
    label: BEHAVIOR_GROUP_LABEL[behavior],
    options: types
      .filter((type) => type.Behavior === behavior)
      .flatMap((type) => [
        {
          key: linkValue(type.ID, "from"),
          label: type.FromName,
          lead: relationshipTypeIcon(type),
        },
        {
          key: linkValue(type.ID, "to"),
          label: type.ToName,
          lead: relationshipTypeIcon(type),
        },
      ]),
  })).filter((group) => group.options.length > 0);
