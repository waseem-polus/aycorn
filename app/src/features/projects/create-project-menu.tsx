import { useRef, useState } from "react";
import { flushSync } from "react-dom";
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
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { WorkflowPickerDrawer } from "@/features/projects/create-project-menu/workflow-picker-drawer";
import { useIsMobile } from "@/hooks/useMobile";
import { useAllWorkflowsQuery } from "@/features/workflows/shared/queries/useAllWorkflowsQuery";
import { useCreateProject } from "@/features/projects/hooks/useCreateProject";
import { useCreateWorkflow } from "@/features/workflows/shared/hooks/useCreateWorkflow";

type Props = {
  folderId?: number;
  onCreated?: (id: number) => void;
  navigateOnCreate?: boolean;
  /**
   * What starts a new project; the picker is anchored to it. Can hold more
   * than the button that calls `onClick` (see `NewButton`).
   */
  renderTrigger: (props: {
    onClick: () => void;
    disabled: boolean;
    open: boolean;
  }) => React.ReactNode;
};

/**
 * Creates a project after picking its workflow (skipped when there's only
 * one), in a popover or, on a phone, a drawer.
 */
export function CreateProjectMenu({
  folderId,
  onCreated,
  navigateOnCreate = false,
  renderTrigger,
}: Props) {
  const isMobile = useIsMobile();
  const anchorRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { data: workflows } = useAllWorkflowsQuery();
  const { create, isPending } = useCreateProject({
    folderId,
    onCreated,
    navigateOnCreate,
  });
  const { create: handleCreateWorkflow } = useCreateWorkflow();

  const handleTriggerClick = () => {
    if ((workflows ?? []).length === 1) {
      create(workflows![0].ID);
      return;
    }
    setOpen((open) => !open);
  };

  const handleSelect = (workflowId: number) => {
    // Closed first, or the picker's focus trap takes the keyboard back.
    flushSync(() => setOpen(false));
    create(workflowId);
  };

  const trigger = renderTrigger({
    onClick: handleTriggerClick,
    disabled: isPending,
    open,
  });

  if (isMobile) {
    return (
      <>
        {trigger}
        <WorkflowPickerDrawer
          open={open}
          onOpenChange={setOpen}
          workflows={workflows ?? []}
          onSelect={handleSelect}
          onCreateWorkflow={handleCreateWorkflow}
        />
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div ref={anchorRef} className="shrink-0">
          {trigger}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="end"
        className="w-[360px] p-0"
        // An anchor, unlike a trigger, doesn't get focus back when it closes.
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (document.activeElement === document.body) {
            anchorRef.current?.querySelector("button")?.focus();
          }
        }}
        // The trigger toggles the popover itself; closing it here first would
        // make that press reopen it.
        onInteractOutside={(e) => {
          if (anchorRef.current?.contains(e.target as Node)) e.preventDefault();
        }}
      >
        <Command>
          <CommandInput placeholder="Search workflows..." />
          <CommandList>
            <CommandEmpty>
              No workflows found.{" "}
              <button
                className="underline hover:cursor-pointer"
                onClick={handleCreateWorkflow}
              >
                Create a workflow here
              </button>
            </CommandEmpty>
            <CommandGroup>
              {(workflows ?? []).map((workflow) => (
                <CommandItem
                  key={workflow.ID}
                  value={`${workflow.Name} ${workflow.Description}`}
                  onSelect={() => handleSelect(workflow.ID)}
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">
                      {workflow.Name === ""
                        ? "Untitled Workflow"
                        : workflow.Name}
                    </span>
                    {workflow.Description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {workflow.Description}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
