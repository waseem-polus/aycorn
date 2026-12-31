import { useRef, useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";
import { ProjectIcon } from "@/features/projects/project-icon";
import { useTaskDrawer } from "@/features/task/task-drawer/task-drawer-context";
import { ProjectPickerDrawer } from "@/features/upcoming/new-task-menu/project-picker-drawer";
import { useCreateUpcomingTask } from "@/features/upcoming/queries/useCreateUpcomingTask";
import { useIsMobile } from "@/hooks/useMobile";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";

/**
 * /upcoming's New Task button: creates the task after picking its project
 * (skipped when there's only one), in a popover or, on a phone, a drawer, then
 * opens it.
 */
export function NewTaskMenu() {
  const isMobile = useIsMobile();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // Archived projects are left out: nobody means to file a new task in one.
  const { data: projects } = useAllProjectsQuery(false);
  const { mutate: createTask, isPending } = useCreateUpcomingTask();
  const { openTask } = useTaskDrawer();

  const create = (projectId: number) => {
    setOpen(false);
    createTask(projectId, { onSuccess: (task) => openTask(task.ID) });
  };

  const handleOpenChange = (next: boolean) => {
    if (next && projects?.length === 1) {
      create(projects[0].ID);
      return;
    }
    setOpen(next);
  };

  useRegisterCommands([
    {
      id: "upcoming.task.create",
      title: "Create task",
      group: "Upcoming",
      icon: PlusIcon,
      keywords: ["new", "add"],
      run: () => triggerRef.current?.click(),
    },
  ]);

  const trigger = (
    <Button
      ref={triggerRef}
      size={isMobile ? "icon" : "default"}
      className="hover:cursor-pointer"
      aria-label="New Task"
      disabled={!projects || isPending}
      // On desktop the popover's trigger handles the press.
      onClick={isMobile ? () => handleOpenChange(true) : undefined}
      aria-haspopup="dialog"
      aria-expanded={open}
    >
      <PlusIcon />
      {!isMobile && "New Task"}
    </Button>
  );

  if (isMobile) {
    return (
      <>
        {trigger}
        <ProjectPickerDrawer
          open={open}
          onOpenChange={setOpen}
          projects={projects ?? []}
          onSelect={create}
        />
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-0">
        <Command>
          <CommandInput placeholder="Search projects..." />
          <CommandList>
            <CommandEmpty>No projects found.</CommandEmpty>
            <CommandGroup>
              {(projects ?? []).map((project) => (
                <CommandItem
                  key={project.ID}
                  // Names repeat (and can be blank), so the id keeps values unique.
                  value={`${project.Name} ${project.ID}`}
                  keywords={[project.Name]}
                  onSelect={() => create(project.ID)}
                >
                  <ProjectIcon project={project} />
                  <span className="truncate">
                    {project.Name || "Untitled Project"}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
