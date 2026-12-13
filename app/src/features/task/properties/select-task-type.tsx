import type { Task, TaskType, TaskTypeCategory } from "@/types/types";
import { useContext, useMemo, useState } from "react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useTaskTypesQuery } from "@/features/task-types/queries/useTaskTypesQuery";
import { useTaskTypeCategoriesQuery } from "@/features/task-types/queries/useTaskTypeCategoriesQuery";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDown, ShapesIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { toTaskType } from "@/features/task/shared/shared-task-type";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";

type Props = {
  onChange?: (task: Task) => void;
  value?: TaskType;
  onValueChange?: (value: TaskType) => void;
  placeholder?: string;
};

type TypeGroup = {
  key: string;
  heading: string;
  types: TaskType[];
};

const groupByCategory = (
  types: TaskType[],
  categories: TaskTypeCategory[],
): TypeGroup[] => {
  const known = new Set(categories.map((c) => c.ID));
  const groups: TypeGroup[] = [...categories]
    .sort((a, b) => a.SortOrder - b.SortOrder)
    .map((c) => ({
      key: `cat-${c.ID}`,
      heading: c.Name || "Untitled Category",
      types: types.filter((t) => t.Category === c.ID),
    }))
    .filter((g) => g.types.length > 0);

  // task_type.category is nullable, so a type can legitimately belong to no
  // category. The task types page never renders those; the selector must, or
  // they'd be unpickable.
  const orphans = types.filter((t) => !known.has(t.Category));
  if (orphans.length > 0) {
    groups.push({
      key: "uncategorized",
      heading: "Uncategorized",
      types: orphans,
    });
  }
  return groups;
};

export function SelectTaskType({
  onChange = () => {},
  value,
  onValueChange,
  placeholder = "Select a type",
}: Props) {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const isControlled = onValueChange !== undefined;
  const [open, setOpen] = useState(false);
  // Inside a phone drawer the list opens as a page over it.
  const inDrawer = useDrawerSubPages() !== null;

  const { data: types = [] } = useTaskTypesQuery();
  const { data: categories = [] } = useTaskTypeCategoriesQuery();

  const groups = useMemo(
    () => groupByCategory(types, categories),
    [types, categories],
  );

  const current = isControlled ? value : task.Type;
  const displayName = current?.ID ? current.Name : placeholder;

  const handleSelect = (selected: TaskType) => {
    setOpen(false);
    const type = toTaskType(selected);
    if (isControlled) {
      onValueChange(type);
      return;
    }
    setTask({ ...task, Type: type });
    onChange({ ...task, Type: type });
  };

  const triggerContent = (
    <>
      {current?.ID ? (
        <TaskTypeIcon type={current} tooltip={false} />
      ) : (
        <ShapesIcon className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className={cn("truncate", !current?.ID && "text-muted-foreground")}>
        {displayName}
      </span>
    </>
  );

  if (inDrawer) {
    return (
      <DrawerSelect
        id="type"
        title="Type"
        description="Pick the task's type."
        aria-label="Type"
        className="w-full"
        searchPlaceholder="Search types…"
        groups={groups.map((group) => ({
          label: group.heading,
          options: group.types.map((tt) => ({
            key: tt.ID,
            label: tt.Name,
            lead: <TaskTypeIcon type={tt} tooltip={false} />,
          })),
        }))}
        selected={current?.ID ? [current.ID] : []}
        onSelect={(key) => {
          const picked = types.find((tt) => tt.ID === key);
          if (picked) handleSelect(picked);
        }}
      >
        {triggerContent}
      </DrawerSelect>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id="type"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className="flex items-center gap-2 min-w-0">
            {triggerContent}
          </span>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search types..." />
          <CommandList>
            <CommandEmpty>
              <div className="text-sm text-muted-foreground">
                No types found.{" "}
                <Link
                  to="/task-types"
                  className="text-primary hover:underline"
                  onClick={() => setOpen(false)}
                >
                  Create a new one.
                </Link>
              </div>
            </CommandEmpty>
            {groups.map((group) => (
              <CommandGroup key={group.key} heading={group.heading}>
                {group.types.map((tt) => (
                  <CommandItem
                    key={tt.ID}
                    value={tt.Name}
                    onSelect={() => handleSelect(tt)}
                  >
                    <TaskTypeIcon type={tt} tooltip={false} />
                    <span>{tt.Name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
