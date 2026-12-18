import { useContext, useId } from "react";
import { ArrowLeftRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskContext } from "@/contexts/task/TaskContext";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useChangeTaskRelationshipMutation } from "@/features/task/relationships/queries/useChangeTaskRelationshipMutation";
import { useTaskRelationshipTypesQuery } from "@/features/task/relationships/queries/useTaskRelationshipTypesQuery";
import {
  linkValue,
  parseLinkValue,
  relationshipTypeIcon,
  relationshipTypeOptionGroups,
} from "@/features/task/relationships/relationship-type-options";
import { capitalize } from "@/features/task/relationships/relationships-grouping";
import { LinkedTaskField } from "@/features/task/relationships/task-relationships-panel/linked-task-sub-page/linked-task-field";
import type { TaskRelationship } from "@/types/types";

/**
 * The link itself, rather than the task at its other end: its type, and a
 * button that swaps its direction (Blocks ⇄ Blocked By). Saves as it changes.
 */
export function LinkedTaskLink({
  relationship,
}: {
  relationship: TaskRelationship;
}) {
  const { ID: linkId, Type: type, Direction: direction } = relationship;
  const { state: currentTask } = useContext(TaskContext);
  const id = useId();
  const { data: types = [] } = useTaskRelationshipTypesQuery();
  const changeLink = useChangeTaskRelationshipMutation();

  const isFrom = direction === "from";
  const name = isFrom ? type.FromName : type.ToName;
  const reverseName = isFrom ? type.ToName : type.FromName;

  const changeLinkTo = (value: string) => {
    const next = parseLinkValue(value);
    const currentIsFrom = next.direction === "from";
    const otherId = relationship.Other.ID;
    changeLink.mutate({
      relationshipId: linkId,
      fromTaskId: currentIsFrom ? currentTask.ID : otherId,
      toTaskId: currentIsFrom ? otherId : currentTask.ID,
      typeId: next.typeId,
    });
  };

  return (
    <LinkedTaskField label="Link" htmlFor={id}>
      <div className="flex gap-2">
        <DrawerSelect
          id={id}
          title="Link type"
          description="Pick how the current task relates to the linked one."
          aria-label="Link type"
          className="h-12 flex-1"
          searchPlaceholder="Search link types…"
          groups={relationshipTypeOptionGroups(types)}
          selected={[linkValue(type.ID, direction)]}
          disabled={changeLink.isPending}
          onSelect={(key) => changeLinkTo(String(key))}
        >
          {relationshipTypeIcon(type)}
          <span className="truncate">{capitalize(name)}</span>
        </DrawerSelect>
        {/* A type that reads the same both ways has nothing to reverse. */}
        {name !== reverseName && (
          <Button
            variant="outline"
            size="icon"
            className="size-12"
            aria-label={`Reverse to "${capitalize(reverseName)}"`}
            disabled={changeLink.isPending}
            onClick={() =>
              changeLinkTo(linkValue(type.ID, isFrom ? "to" : "from"))
            }
          >
            <ArrowLeftRightIcon />
          </Button>
        )}
      </div>
    </LinkedTaskField>
  );
}
