import {
  ClipboardIcon,
  CopyCheckIcon,
  CopyPlusIcon,
  FileTextIcon,
  FolderInputIcon,
  Trash2Icon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { DrawerActionRow } from "@/features/drawer-pages/drawer-action-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDuplicate: () => void;
  onCopyToProject: () => void;
  onMoveToProject: () => void;
  onCopyAsMarkdown?: () => void;
  onCopyAsPlainText?: () => void;
  isEditorReady: boolean;
  onDelete: () => void;
};

const TITLE = "Task actions";
const DESCRIPTION = "Duplicate, copy, move or delete the task.";

/**
 * The task's ⋯ menu on a phone: an action sheet of touch-sized rows in an
 * `ExpandableDrawer` (drag the handle up for full screen). From inside the
 * task drawer it's a nested drawer, rising from the bottom over it. Every
 * action closes it first, so a dialog it opens (move, delete) isn't stacked
 * under it.
 */
export function TaskActionsSheet({
  open,
  onOpenChange,
  onDuplicate,
  onCopyToProject,
  onMoveToProject,
  onCopyAsMarkdown,
  onCopyAsPlainText,
  isEditorReady,
  onDelete,
}: Props) {
  // Only drawers (the task drawer) host sub-pages, so this says we're in one.
  const inDrawer = useDrawerSubPages() !== null;

  const run = (action?: () => void) => () => {
    onOpenChange(false);
    action?.();
  };

  const rows = (
    <div
      className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2"
      data-vaul-no-drag
    >
      <DrawerActionRow
        icon={<CopyCheckIcon />}
        label="Duplicate"
        onClick={run(onDuplicate)}
      />
      <DrawerActionRow
        icon={<CopyPlusIcon />}
        label="Copy to project"
        onClick={run(onCopyToProject)}
      />
      <DrawerActionRow
        icon={<FolderInputIcon />}
        label="Move to project"
        onClick={run(onMoveToProject)}
      />
      <Separator className="my-1" />
      <DrawerActionRow
        icon={<ClipboardIcon />}
        label="Copy as Markdown"
        disabled={!isEditorReady || !onCopyAsMarkdown}
        onClick={run(onCopyAsMarkdown)}
      />
      <DrawerActionRow
        icon={<FileTextIcon />}
        label="Copy as plain text"
        disabled={!onCopyAsPlainText}
        onClick={run(onCopyAsPlainText)}
      />
      <Separator className="my-1" />
      <DrawerActionRow
        icon={<Trash2Icon />}
        label="Delete"
        destructive
        onClick={run(onDelete)}
      />
    </div>
  );

  return (
    <ExpandableDrawer
      open={open}
      onOpenChange={onOpenChange}
      nested={inDrawer}
      fitContent
    >
      <DrawerPageHeader title={TITLE} description={DESCRIPTION} />
      {rows}
    </ExpandableDrawer>
  );
}
