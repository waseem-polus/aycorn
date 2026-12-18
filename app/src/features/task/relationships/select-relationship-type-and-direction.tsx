import { useMemo } from "react";
import { Slot } from "@radix-ui/react-slot";
import { Badge } from "@/components/ui/badge";
import { LinkIcon } from "lucide-react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { useTaskRelationshipTypesQuery } from "@/features/task/relationships/queries/useTaskRelationshipTypesQuery";
import { stageBadgeClass, stageStrokeClass } from "@/features/stage/stage-palette";
import {
  RELATIONSHIP_BEHAVIORS,
  type RelationshipBehavior,
  type TaskRelationshipType,
} from "@/types/types";

const BEHAVIOR_GROUP_LABEL: Record<RelationshipBehavior, string> = {
  blocking: "Blocking",
  subtask: "Subtask",
  link: "Link",
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (typeId: number, direction: "from" | "to") => void;
  trigger: React.ReactNode;
};

export function SelectRelationshipTypeAndDirection({
  open,
  onOpenChange,
  onSelect,
  trigger,
}: Props) {
  const { data: relationshipTypes = [] } = useTaskRelationshipTypesQuery();

  const typesByBehavior = useMemo(() => {
    const map = new Map<RelationshipBehavior, TaskRelationshipType[]>();
    for (const t of relationshipTypes) {
      const list = map.get(t.Behavior as RelationshipBehavior) ?? [];
      list.push(t);
      map.set(t.Behavior as RelationshipBehavior, list);
    }
    return map;
  }, [relationshipTypes]);

  // Inside a phone drawer the list opens as a page over it.
  const inDrawer = useDrawerSubPages() !== null;

  if (inDrawer) {
    const icon = (type: TaskRelationshipType) => (
      <DynamicIcon
        name={type.Icon as IconName}
        className={stageStrokeClass(type.Color)}
        fallback={() => <LinkIcon className="size-4" />}
      />
    );
    const groups = RELATIONSHIP_BEHAVIORS.filter((b) =>
      typesByBehavior.has(b),
    ).map((behavior) => ({
      label: BEHAVIOR_GROUP_LABEL[behavior],
      options: typesByBehavior.get(behavior)!.flatMap((type) => [
        { key: `${type.ID}-from`, label: type.FromName, lead: icon(type) },
        { key: `${type.ID}-to`, label: type.ToName, lead: icon(type) },
      ]),
    }));

    return (
      <>
        <Slot onClick={() => onOpenChange(true)}>{trigger}</Slot>
        <DrawerSubPage
          open={open}
          onOpenChange={onOpenChange}
          title="Link"
          description="Pick how the task to link relates to this one."
        >
          <DrawerOptionList
            label="Link type"
            groups={groups}
            selected={[]}
            searchPlaceholder="Search link types…"
            emptyMessage="No relationship types found."
            onSelect={(key) => {
              // Picking moves on to the task picker; the caller swaps pages.
              const [id, direction] = String(key).split("-");
              onSelect(Number(id), direction as "from" | "to");
            }}
          />
        </DrawerSubPage>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-60 p-0" align="start">
        <Command>
          <CommandList>
            {RELATIONSHIP_BEHAVIORS.filter((b) => typesByBehavior.has(b)).map((behavior) => (
              <CommandGroup key={behavior} heading={BEHAVIOR_GROUP_LABEL[behavior]}>
                {typesByBehavior.get(behavior)!.flatMap((type) => [
                  <CommandItem
                    key={`${type.ID}-from`}
                    value={type.FromName}
                    onSelect={() => onSelect(type.ID, "from")}
                    className="flex items-center gap-2"
                  >
                    <Badge
                      variant="outline"
                      className={stageBadgeClass(type.Color)}
                    >
                      <DynamicIcon
                        name={type.Icon as IconName}
                        className={stageStrokeClass(type.Color)}
                        fallback={() => <LinkIcon className="size-3" />}
                      />
                      {type.FromName}
                    </Badge>
                  </CommandItem>,
                  <CommandItem
                    key={`${type.ID}-to`}
                    value={type.ToName}
                    onSelect={() => onSelect(type.ID, "to")}
                    className="flex items-center gap-2"
                  >
                    <Badge
                      variant="outline"
                      className={stageBadgeClass(type.Color)}
                    >
                      <DynamicIcon
                        name={type.Icon as IconName}
                        className={stageStrokeClass(type.Color)}
                        fallback={() => <LinkIcon className="size-3" />}
                      />
                      {type.ToName}
                    </Badge>
                  </CommandItem>,
                ])}
              </CommandGroup>
            ))}
            <CommandEmpty>No relationship types found.</CommandEmpty>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
