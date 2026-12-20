import { useState } from "react";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  ArrowUpDownIcon,
  CopyIcon,
  PackageIcon,
  PaletteIcon,
  PinIcon,
  PinOffIcon,
  SettingsIcon,
  TextCursorInputIcon,
  Trash2Icon,
  WorkflowIcon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ColorPicker } from "@/features/color-picker/color-picker";
import { DrawerActionRow } from "@/features/drawer-pages/drawer-action-row";
import { DrawerNavRow } from "@/features/drawer-pages/drawer-nav-row";
import { DrawerOptionList } from "@/features/drawer-pages/drawer-option-list";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { IconPickerDrawer } from "@/features/icon-picker/icon-picker-drawer";
import { folderName } from "@/features/projects/folder-name";
import type { ProjectCardActions } from "@/features/projects/project-card/project-card-actions";

type Props = ProjectCardActions & {
  onReorder?: () => void;
  onClose: () => void;
};

/**
 * The rows of `ProjectCardActionsSheet`. Separate from it so which page is
 * open resets with each opening. Every action closes the sheet first, so the
 * delete dialog isn't stacked under it.
 */
export function ProjectCardActionRows({
  project,
  folders,
  onRename,
  onIconSelect,
  onColorSelect,
  onTogglePin,
  onToggleArchive,
  onDuplicate,
  onMoveToFolder,
  onSettings,
  onWorkflow,
  onDelete,
  onReorder,
  onClose,
}: Props) {
  const [page, setPage] = useState<"icon" | "folder" | null>(null);
  const currentFolder = folders.find((f) => f.ID === project.Folder);

  const run = (action: () => void) => () => {
    onClose();
    action();
  };
  const handlePageOpenChange = (open: boolean) => {
    if (!open) setPage(null);
  };

  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2"
      data-vaul-no-drag
    >
      {/* An archived project is out of play: it can only be restored or removed. */}
      {project.Archived ? (
        <DrawerActionRow
          icon={<ArchiveRestoreIcon />}
          label="Unarchive"
          onClick={run(onToggleArchive)}
        />
      ) : (
        <>
          <DrawerActionRow
            icon={<TextCursorInputIcon />}
            label="Rename"
            onClick={run(onRename)}
          />
          <DrawerNavRow
            icon={<PaletteIcon className="text-muted-foreground" />}
            label="Change icon"
            onClick={() => setPage("icon")}
          />
          <DrawerActionRow
            icon={project.Pinned ? <PinOffIcon /> : <PinIcon />}
            label={project.Pinned ? "Unpin" : "Pin"}
            onClick={run(onTogglePin)}
          />
          <Separator className="my-1" />
          <DrawerNavRow
            icon={<PackageIcon className="text-muted-foreground" />}
            label="Move to category"
            value={currentFolder && folderName(currentFolder)}
            onClick={() => setPage("folder")}
          />
          {onReorder && (
            <DrawerActionRow
              icon={<ArrowUpDownIcon />}
              label="Reorder"
              onClick={run(onReorder)}
            />
          )}
          <DrawerActionRow
            icon={<CopyIcon />}
            label="Duplicate configuration"
            onClick={run(onDuplicate)}
          />
          <Separator className="my-1" />
          <DrawerActionRow
            icon={<SettingsIcon />}
            label="Settings"
            onClick={run(onSettings)}
          />
          <DrawerActionRow
            icon={<WorkflowIcon />}
            label="Workflow"
            onClick={run(onWorkflow)}
          />
          <Separator className="my-1" />
          <DrawerActionRow
            icon={<ArchiveIcon />}
            label="Archive"
            onClick={run(onToggleArchive)}
          />
        </>
      )}
      <DrawerActionRow
        icon={<Trash2Icon />}
        label="Delete"
        destructive
        onClick={run(onDelete)}
      />

      <IconPickerDrawer
        open={page === "icon"}
        onOpenChange={handlePageOpenChange}
        value={project.Icon}
        onSelect={(icon) => run(() => onIconSelect(icon))()}
        headerSlot={
          <ColorPicker value={project.Color} onSelect={onColorSelect} />
        }
      />
      <DrawerSubPage
        open={page === "folder"}
        onOpenChange={handlePageOpenChange}
        title="Move to category"
        description="Pick the category this project belongs in."
      >
        <DrawerOptionList
          label="Categories"
          searchPlaceholder="Search categories…"
          options={folders.map((f) => ({ key: f.ID, label: folderName(f) }))}
          selected={[project.Folder]}
          onSelect={(key) => {
            if (key === project.Folder) setPage(null);
            else run(() => onMoveToFolder(Number(key)))();
          }}
        />
      </DrawerSubPage>
    </div>
  );
}
