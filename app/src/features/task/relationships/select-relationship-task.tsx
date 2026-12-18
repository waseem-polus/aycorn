import { useMemo, useState } from "react";
import { Slot } from "@radix-ui/react-slot";
import { PlusIcon } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { useAllTasksForRelationshipQuery } from "@/features/task/relationships/queries/useAllTasksForRelationshipQuery";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";
import { useAllStagesQuery } from "@/features/stage/queries/useAllStagesQuery";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import type { Project, Stage, TaskWithProject } from "@/types/types";
import TaskPriorityIcon from "../properties/icons/TaskPriorityIcon";
import TaskTypeIcon from "../properties/task-type-icon";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  excludeTaskIds: Set<number>;
  onSelect: (task: TaskWithProject) => void;
  /**
   * Adds a "Create new task" option as the first item; called with the search
   * text, which becomes the new task's name. Omit to hide the option.
   */
  onCreate?: (name: string) => void;
  trigger: React.ReactNode;
};

export function SelectRelationshipTask({
  open,
  onOpenChange,
  excludeTaskIds,
  onSelect,
  onCreate,
  trigger,
}: Props) {
  const [search, setSearch] = useState("");
  const { data: tasks = [], isLoading: tasksLoading } =
    useAllTasksForRelationshipQuery(open);
  const { data: projects = [] } = useAllProjectsQuery();
  const { data: stages = [] } = useAllStagesQuery();

  const projectById = useMemo(
    () => new Map<number, Project>(projects.map((p: Project) => [p.ID, p])),
    [projects],
  );

  const stageById = useMemo(
    () => new Map<number, Stage>(stages.map((s: Stage) => [s.ID, s])),
    [stages],
  );

  const tasksByProject = useMemo(() => {
    const filtered = tasks.filter((t) => !excludeTaskIds.has(t.ID));
    const groups = new Map<number, TaskWithProject[]>();
    for (const task of filtered) {
      const list = groups.get(task.ProjectID) ?? [];
      list.push(task);
      groups.set(task.ProjectID, list);
    }
    return groups;
  }, [tasks, excludeTaskIds]);

  const handleOpenChange = (next: boolean) => {
    if (!next) setSearch("");
    onOpenChange(next);
  };

  const handleSelect = (task: TaskWithProject) => {
    handleOpenChange(false);
    onSelect(task);
  };

  const handleCreate = () => {
    const name = search.trim();
    handleOpenChange(false);
    onCreate?.(name);
  };

  // Inside a phone drawer the list opens as a page over it.
  const inDrawer = useDrawerSubPages() !== null;

  if (inDrawer) {
    const taskById = new Map(
      [...tasksByProject.values()].flat().map((t) => [t.ID, t]),
    );
    const groups = [...tasksByProject.entries()].map(
      ([projectId, projectTasks]) => ({
        label: projectById.get(projectId)?.Name ?? `Project ${projectId}`,
        options: projectTasks.map((task) => ({
          key: task.ID,
          label: task.Name || "Untitled Task",
          sublabel: stageById.get(task.Stage as unknown as number)?.Name,
          lead: <TaskTypeIcon type={task.Type} />,
        })),
      }),
    );

    return (
      <>
        <Slot onClick={() => handleOpenChange(true)}>{trigger}</Slot>
        <DrawerSubPage
          open={open}
          onOpenChange={handleOpenChange}
          title="Task"
          description="Pick the task to link, or type a name to create one."
        >
          {tasksLoading ? (
            <div className="flex flex-col gap-2 p-4">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : (
            <DrawerOptionList
              label="Tasks"
              groups={groups}
              selected={[]}
              searchPlaceholder="Search tasks…"
              emptyMessage="No tasks found."
              onSelect={(key) => {
                const task = taskById.get(Number(key));
                if (task) handleSelect(task);
              }}
              onCreate={
                onCreate &&
                ((name) => {
                  handleOpenChange(false);
                  onCreate(name);
                })
              }
            />
          )}
        </DrawerSubPage>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-80 sm:min-w-lg p-0" align="end">
        <Command>
          <CommandInput
            placeholder="Search tasks..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {onCreate && (
              // forceMount keeps it listed (and first) whatever the search.
              <CommandGroup forceMount className="border-b">
                <CommandItem
                  forceMount
                  value="__create-new-task__"
                  onSelect={handleCreate}
                  className="flex flex-row gap-3 py-2 items-center"
                >
                  <PlusIcon />
                  <span className="text-sm">Create new task</span>
                </CommandItem>
              </CommandGroup>
            )}
            {tasksLoading ? (
              <div className="flex flex-col gap-2 p-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : tasksByProject.size === 0 ? (
              <CommandEmpty>No tasks found.</CommandEmpty>
            ) : (
              Array.from(tasksByProject.entries()).map(
                ([projectId, projectTasks]) => {
                  const project = projectById.get(projectId);
                  return (
                    <CommandGroup
                      key={projectId}
                      heading={project?.Name ?? `Project ${projectId}`}
                      className="border-b"
                    >
                      {projectTasks.map((task) => {
                        const stage = stageById.get(
                          task.Stage as unknown as number,
                        );
                        return (
                            <CommandItem
                                key={task.ID}
                                value={`${task.Name} ${project?.Name ?? ""}`}
                                onSelect={() => handleSelect(task)}
                                className="flex flex-row gap-3 py-2 items-center"
                            >
                                <TaskTypeIcon type={task.Type} />

                                <span className="flex-1 truncate text-sm">
                                    {task.Name || "Untitled Task"}
                                </span>

                                {stage && (
                                    <WorkflowStageChip stage={stage} className="shrink-0 text-xs" />
                                )}

                                <TaskPriorityIcon variant={task.Priority} className="shrink-0" />
                            </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  );
                },
              )
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
