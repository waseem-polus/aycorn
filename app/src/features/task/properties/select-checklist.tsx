import type { Checklist, Task } from "@/types/types";
import { useContext, useState } from "react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { ChevronDown, GoalIcon, LandPlotIcon, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useChecklistMutation } from "@/queries/useChecklistMutation";
import { toast } from "sonner";
import { DrawerSelect } from "@/features/drawer-pages/drawer-select";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";

type Props = {
  onChange?: (task: Task) => void;
  value?: number;
  onValueChange?: (value: number) => void;
  placeholder?: string;
};

export function SelectChecklist({
  onChange = () => {},
  value,
  onValueChange,
  placeholder = "Select a checklist",
}: Props) {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const { Checklists: checklists, Project } = useContext(ProjectContext);
  const isControlled = onValueChange !== undefined;
  const [open, setOpen] = useState(false);
  // Inside a phone drawer the list opens as a page over it.
  const inDrawer = useDrawerSubPages() !== null;
  const [searchValue, setSearchValue] = useState("");
  const { create } = useChecklistMutation(Project.ID);

  const currentId = isControlled ? value : task.Checklist;
  const current = checklists.find((c) => c.ID === currentId);
  const displayName = current
    ? current.Name !== ""
      ? current.Name
      : "Untitled Checklist"
    : placeholder;

  const trimmedSearch = searchValue.trim().toLowerCase();
  const filteredChecklists = checklists.filter(
    (c) =>
      trimmedSearch === "" ||
      (c.Name !== "" ? c.Name : "Untitled Checklist")
        .toLowerCase()
        .includes(trimmedSearch),
  );

  const handleSelect = (checklistId: number) => {
    setOpen(false);
    setSearchValue("");
    if (isControlled) {
      onValueChange(checklistId);
      return;
    }
    setTask({ ...task, Checklist: checklistId });
    onChange({ ...task, Checklist: checklistId });
  };

  const handleCreate = (name = searchValue.trim()) => {
    create.mutate(name, {
      onSuccess: (newChecklist: Checklist) => {
        handleSelect(newChecklist.ID);
      },
      onError: () => toast.error("Failed to create checklist"),
    });
  };

  const triggerContent = (
    <>
      <LandPlotIcon
        className={cn("size-4 shrink-0", !current && "text-muted-foreground")}
      />
      <span className={cn("truncate", !current && "text-muted-foreground")}>
        {displayName}
      </span>
    </>
  );

  if (inDrawer) {
    return (
      <DrawerSelect
        id="checklist"
        title="Checklist"
        description="Pick the checklist the task belongs to, or create one."
        aria-label="Checklist"
        className="w-full"
        searchPlaceholder="Search or create…"
        options={checklists.map((checklist) => ({
          key: checklist.ID,
          label: checklist.Name !== "" ? checklist.Name : "Untitled Checklist",
          lead: <LandPlotIcon />,
          sublabel: checklist.IsDefault ? "Default" : undefined,
        }))}
        selected={currentId !== undefined ? [currentId] : []}
        onSelect={(key) => handleSelect(Number(key))}
        onCreate={handleCreate}
      >
        {triggerContent}
      </DrawerSelect>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id="checklist"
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
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search checklists..."
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList>
            <CommandEmpty>No checklists found.</CommandEmpty>
            {filteredChecklists.length > 0 && (
              <CommandGroup>
                {filteredChecklists.map((checklist) => (
                  <CommandItem
                    key={checklist.ID}
                    value={checklist.ID.toString()}
                    onSelect={() => handleSelect(checklist.ID)}
                  >
                    <LandPlotIcon className="size-4 shrink-0" />
                    <span className="flex-1">
                      {checklist.Name !== ""
                        ? checklist.Name
                        : "Untitled Checklist"}
                    </span>
                    {checklist.IsDefault && (
                      <Tooltip>
                        <TooltipTrigger>
                          <Badge variant="outline">
                            <GoalIcon className="text-muted-foreground" />
                            default
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          This is the default checklist for new tasks
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {searchValue.trim() &&
              !filteredChecklists.some(
                (c) =>
                  (c.Name !== ""
                    ? c.Name
                    : "Untitled Checklist"
                  ).toLowerCase() === trimmedSearch,
              ) && (
                <CommandGroup>
                  <CommandItem
                    value={`__create__${searchValue}`}
                    onSelect={() => handleCreate()}
                  >
                    <Plus className="size-4 shrink-0" />
                    <span>
                      Create{" "}
                      <span className="font-medium">
                        "{searchValue.trim()}"
                      </span>
                    </span>
                  </CommandItem>
                </CommandGroup>
              )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
