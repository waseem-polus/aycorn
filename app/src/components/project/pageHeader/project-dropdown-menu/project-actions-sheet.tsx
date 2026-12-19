import {
  PinIcon,
  PinOffIcon,
  SettingsIcon,
  TextCursorInputIcon,
  Trash2Icon,
  WorkflowIcon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { DrawerActionRow } from "@/features/drawer-pages/drawer-action-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pinned: boolean;
  onRename: () => void;
  onTogglePin: () => void;
  onOpenSettings: () => void;
  onOpenWorkflow: () => void;
  onDelete: () => void;
};

/**
 * The project's ⋯ menu on a phone: an action sheet of touch-sized rows. Every
 * action closes it first, so the delete dialog isn't stacked under it.
 */
export function ProjectActionsSheet({
  open,
  onOpenChange,
  pinned,
  onRename,
  onTogglePin,
  onOpenSettings,
  onOpenWorkflow,
  onDelete,
}: Props) {
  const run = (action: () => void) => () => {
    onOpenChange(false);
    action();
  };

  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange} fitContent>
      <DrawerPageHeader
        title="Project actions"
        description="Rename, pin, configure or delete the project."
      />
      <div
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2"
        data-vaul-no-drag
      >
        <DrawerActionRow
          icon={<TextCursorInputIcon />}
          label="Rename"
          onClick={run(onRename)}
        />
        <DrawerActionRow
          icon={pinned ? <PinOffIcon /> : <PinIcon />}
          label={pinned ? "Unpin" : "Pin"}
          onClick={run(onTogglePin)}
        />
        <Separator className="my-1" />
        <DrawerActionRow
          icon={<SettingsIcon />}
          label="Settings"
          onClick={run(onOpenSettings)}
        />
        <DrawerActionRow
          icon={<WorkflowIcon />}
          label="Workflow"
          onClick={run(onOpenWorkflow)}
        />
        <Separator className="my-1" />
        <DrawerActionRow
          icon={<Trash2Icon />}
          label="Delete"
          destructive
          onClick={run(onDelete)}
        />
      </div>
    </ExpandableDrawer>
  );
}
