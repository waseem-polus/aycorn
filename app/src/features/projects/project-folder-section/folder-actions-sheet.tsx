import {
  ArrowUpDownIcon,
  ChevronsDownUp,
  ChevronsUpDown,
  Trash2Icon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { DrawerActionRow } from "@/features/drawer-pages/drawer-action-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  archivedView: boolean;
  visibleFolderIds: number[];
  emptyFolderIds: number[];
  nonEmptyFolderIds: number[];
  collapseFolders: (ids: number[]) => void;
  expandFolders: (ids: number[]) => void;
  onReorder: () => void;
  /** Left out for the default folder, which can't be deleted. */
  onDelete?: () => void;
};

/** A folder's ⋯ menu on a phone: an action sheet of touch-sized rows. */
export function FolderActionsSheet({
  open,
  onOpenChange,
  title,
  archivedView,
  visibleFolderIds,
  emptyFolderIds,
  nonEmptyFolderIds,
  collapseFolders,
  expandFolders,
  onReorder,
  onDelete,
}: Props) {
  const run = (action: () => void) => () => {
    onOpenChange(false);
    action();
  };

  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange} fitContent>
      <DrawerPageHeader
        title={title}
        description="Reorder, collapse, expand or delete categories."
      />
      <div
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2"
        data-vaul-no-drag
      >
        <DrawerActionRow
          icon={<ArrowUpDownIcon />}
          label="Reorder"
          onClick={run(onReorder)}
        />
        <Separator className="my-1" />
        <DrawerActionRow
          icon={<ChevronsDownUp />}
          label="Collapse all"
          disabled={visibleFolderIds.length === 0}
          onClick={run(() => collapseFolders(visibleFolderIds))}
        />
        <DrawerActionRow
          icon={<ChevronsUpDown />}
          label="Expand all"
          disabled={visibleFolderIds.length === 0}
          onClick={run(() => expandFolders(visibleFolderIds))}
        />
        {!archivedView && (
          <>
            <DrawerActionRow
              icon={<ChevronsDownUp />}
              label="Collapse empty"
              disabled={emptyFolderIds.length === 0}
              onClick={run(() => collapseFolders(emptyFolderIds))}
            />
            <DrawerActionRow
              icon={<ChevronsUpDown />}
              label="Expand non-empty"
              disabled={nonEmptyFolderIds.length === 0}
              onClick={run(() => expandFolders(nonEmptyFolderIds))}
            />
          </>
        )}
        {onDelete && (
          <>
            <Separator className="my-1" />
            <DrawerActionRow
              icon={<Trash2Icon />}
              label="Delete"
              destructive
              onClick={run(onDelete)}
            />
          </>
        )}
      </div>
    </ExpandableDrawer>
  );
}
