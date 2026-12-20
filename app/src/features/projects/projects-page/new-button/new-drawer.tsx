import { PackagePlusIcon } from "lucide-react";
import { DrawerOptionRow } from "@/features/drawer-pages/drawer-option-row";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import { FolderPlusCornerIcon } from "@/features/projects/folder-plus-corner-icon";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateProject: () => void;
  onCreateFolder: () => void;
  /** While something is already being created. */
  disabled: boolean;
};

/** The icon spans the label and its description instead of sitting on the label's line. */
const ROW = "items-center gap-4 [&_svg]:size-6";

/**
 * Picks what the New button creates, on a phone. Opens at the usual
 * three-quarters height rather than its content's: the button is at the top of
 * the screen, so the choices shouldn't be at the very bottom.
 */
export function NewDrawer({
  open,
  onOpenChange,
  onCreateProject,
  onCreateFolder,
  disabled,
}: Props) {
  const run = (action: () => void) => () => {
    if (disabled) return;
    onOpenChange(false);
    action();
  };

  return (
    <ExpandableDrawer open={open} onOpenChange={onOpenChange}>
      <DrawerPageHeader title="New" description="Choose what to create." />
      <div className="flex flex-col gap-0.5 p-2">
        <DrawerOptionRow
          selected={false}
          className={ROW}
          icon={<FolderPlusCornerIcon />}
          description="A place for tasks that follow a workflow"
          onClick={run(onCreateProject)}
        >
          Project
        </DrawerOptionRow>
        <DrawerOptionRow
          selected={false}
          className={ROW}
          icon={<PackagePlusIcon />}
          description="A group to organize related projects"
          onClick={run(onCreateFolder)}
        >
          Category
        </DrawerOptionRow>
      </div>
    </ExpandableDrawer>
  );
}
