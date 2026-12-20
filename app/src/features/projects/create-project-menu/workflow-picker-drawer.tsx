import { PlusIcon } from "lucide-react";
import { DrawerHeaderButton } from "@/features/drawer-pages/drawer-header-button";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import type { Workflow } from "@/types/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflows: Workflow[];
  onSelect: (workflowId: number) => void;
  onCreateWorkflow: () => void;
};

/** Picks a new project's workflow on a phone — `CreateProjectMenu`'s popover as a drawer. */
export function WorkflowPickerDrawer({
  open,
  onOpenChange,
  workflows,
  onSelect,
  onCreateWorkflow,
}: Props) {
  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange}>
      <DrawerPageHeader
        title="New project"
        description="Choose the new project's workflow."
        actions={
          <DrawerHeaderButton
            label="New workflow"
            icon={<PlusIcon />}
            onClick={() => {
              onOpenChange(false);
              onCreateWorkflow();
            }}
          />
        }
      />
      <DrawerOptionList
        label="Workflows"
        searchPlaceholder="Search workflows…"
        emptyMessage="No workflows yet. Create one with + above."
        options={workflows.map((w) => ({
          key: w.ID,
          label: w.Name || "Untitled Workflow",
          description: w.Description || undefined,
        }))}
        selected={[]}
        onSelect={(key) => onSelect(Number(key))}
      />
    </ExpandableDrawer>
  );
}
