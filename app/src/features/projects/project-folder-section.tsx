import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  GripVertical,
  MoreHorizontal,
  Plus,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditableHeader } from "@/components/EditableHeader";
import { useFocusAndSelect } from "@/hooks/useFocusAndSelect";
import { DeleteProjectFolderDialog } from "@/features/projects/delete-project-folder-dialog";
import { useProjectFolderMutation } from "@/features/projects/queries/useProjectFolderMutation";
import { CreateProjectMenu } from "@/features/projects/create-project-menu";
import { FolderActionsSheet } from "@/features/projects/project-folder-section/folder-actions-sheet";
import { useIsMobile } from "@/hooks/useMobile";
import { folderName } from "@/features/projects/folder-name";
import { cn } from "@/lib/utils";
import type { Project, ProjectFolder } from "@/types/types";

type Props = {
  folder: ProjectFolder;
  allFolders: ProjectFolder[];
  projects: Project[];
  isDropTarget: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  archivedView: boolean;
  visibleFolderIds: number[];
  emptyFolderIds: number[];
  nonEmptyFolderIds: number[];
  collapseFolders: (ids: number[]) => void;
  expandFolders: (ids: number[]) => void;
  /** The page's reorder mode (phones): grips showing, everything else out of the way. */
  reordering: boolean;
  onReorder: () => void;
  renderProjectCard: (project: Project) => React.ReactNode;
};

export function ProjectFolderSection({
  folder,
  allFolders,
  projects,
  isDropTarget,
  collapsed,
  onToggleCollapsed,
  archivedView,
  visibleFolderIds,
  emptyFolderIds,
  nonEmptyFolderIds,
  collapseFolders,
  expandFolders,
  reordering,
  onReorder,
  renderProjectCard,
}: Props) {
  const [isEditingName, setIsEditingName] = useState(false);
  const isMobile = useIsMobile();
  const [actionsOpen, setActionsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const nameRef = useRef<HTMLHeadingElement>(null);

  const { updateFolder } = useProjectFolderMutation();

  useFocusAndSelect(nameRef, isEditingName);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `folder-${folder.ID}`,
    data: { type: "folder", folderId: folder.ID },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const canRename = !folder.IsDefault && !reordering;

  const handleSaveName = (newName: string) => {
    setIsEditingName(false);
    if (newName !== folder.Name) {
      updateFolder.mutate(
        { id: folder.ID, name: newName },
        { onError: () => toast.error("Failed to rename category.") },
      );
    }
  };

  const handleProjectCreated = () => {
    if (collapsed) expandFolders([folder.ID]);
  };

  const grip = (
    <button
      className={cn(
        "cursor-grab touch-none select-none text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent",
        // Lined up with the cards' grips, which sit inside their padding.
        isMobile &&
          "mr-[9px] flex size-11 shrink-0 items-center justify-center",
      )}
      data-drag-handle=""
      {...attributes}
      {...listeners}
      aria-label="Drag to reorder category"
    >
      <GripVertical className={isMobile ? "size-5" : "size-4"} />
    </button>
  );

  return (
    <>
      <div
        ref={setNodeRef}
        data-folder-section=""
        style={style}
        className={cn(
          "flex flex-col gap-2 rounded-lg border border-transparent py-1 transition-colors",
          isDragging && "opacity-50",
          isDropTarget && !isDragging && "border-primary/40 bg-primary/5",
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-1">
          {!isMobile && grip}

          <button
            onClick={onToggleCollapsed}
            className={cn(
              "text-muted-foreground hover:text-foreground p-0.5 rounded hover:bg-accent",
              isMobile && "flex size-11 shrink-0 items-center justify-center",
            )}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand category" : "Collapse category"}
          >
            {collapsed ? (
              <ChevronRight className={isMobile ? "size-5" : "size-4"} />
            ) : (
              <ChevronDown className={isMobile ? "size-5" : "size-4"} />
            )}
          </button>

          {isEditingName && !folder.IsDefault ? (
            <div
              className="flex-1 min-w-0"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <EditableHeader
                ref={nameRef}
                value={folder.Name}
                setValue={handleSaveName}
                onBlur={() => setIsEditingName(false)}
                placeholder="Untitled Category"
                className={cn(
                  "font-medium p-0.5 min-h-0",
                  isMobile ? "text-base" : "text-sm",
                )}
              />
            </div>
          ) : (
            <button
              className={cn(
                "flex-1 min-w-0 text-left text-sm font-medium truncate px-0.5 py-0.5 rounded",
                isMobile && "min-h-11",
                canRename && "hover:bg-accent cursor-text hover:underline",
                !canRename && "cursor-default",
              )}
              onClick={() => {
                if (canRename) setTimeout(() => setIsEditingName(true), 0);
              }}
            >
              {folderName(folder)}
              <span className="text-muted-foreground font-normal ml-1.5">
                ({projects.length})
              </span>
            </button>
          )}

          {/* A phone shows grips only while reordering, at the thumb's edge. */}
          {reordering && grip}
          {!reordering && (
            <div className="flex items-center gap-0.5 shrink-0">
              <CreateProjectMenu
                folderId={folder.ID}
                onCreated={handleProjectCreated}
                renderTrigger={({ onClick, disabled }) => (
                  <Button
                    variant="ghost"
                    size="icon"
                    className={isMobile ? "size-11" : "size-7"}
                    onClick={onClick}
                    disabled={disabled}
                    aria-label="Add project to category"
                  >
                    <Plus className={isMobile ? "size-5" : "size-4"} />
                  </Button>
                )}
              />

              {isMobile ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label="Category options"
                  aria-haspopup="dialog"
                  aria-expanded={actionsOpen}
                  onClick={() => setActionsOpen(true)}
                >
                  <MoreHorizontal className="size-5" />
                </Button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      aria-label="Category options"
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      disabled={visibleFolderIds.length === 0}
                      onClick={() => collapseFolders(visibleFolderIds)}
                    >
                      <ChevronsDownUp />
                      Collapse all
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={visibleFolderIds.length === 0}
                      onClick={() => expandFolders(visibleFolderIds)}
                    >
                      <ChevronsUpDown />
                      Expand all
                    </DropdownMenuItem>
                    {!archivedView && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          disabled={emptyFolderIds.length === 0}
                          onClick={() => collapseFolders(emptyFolderIds)}
                        >
                          <ChevronsDownUp />
                          Collapse empty
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={nonEmptyFolderIds.length === 0}
                          onClick={() => expandFolders(nonEmptyFolderIds)}
                        >
                          <ChevronsUpDown />
                          Expand non-empty
                        </DropdownMenuItem>
                      </>
                    )}
                    {!folder.IsDefault && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteOpen(true)}
                        >
                          <Trash2Icon />
                          Delete
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>

        {/* Card grid */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              key="grid"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-1 sm:pl-7">
                {projects.length === 0 ? (
                  <div className="col-span-full flex items-center justify-center rounded-lg border border-dashed py-6 text-sm text-muted-foreground">
                    No projects in this category.
                  </div>
                ) : (
                  projects.map((project) => (
                    <React.Fragment key={project.ID}>
                      {renderProjectCard(project)}
                    </React.Fragment>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isMobile && (
        <FolderActionsSheet
          open={actionsOpen}
          onOpenChange={setActionsOpen}
          title={folderName(folder)}
          archivedView={archivedView}
          visibleFolderIds={visibleFolderIds}
          emptyFolderIds={emptyFolderIds}
          nonEmptyFolderIds={nonEmptyFolderIds}
          collapseFolders={collapseFolders}
          expandFolders={expandFolders}
          onReorder={onReorder}
          onDelete={folder.IsDefault ? undefined : () => setDeleteOpen(true)}
        />
      )}

      <DeleteProjectFolderDialog
        folder={folder}
        allFolders={allFolders}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
