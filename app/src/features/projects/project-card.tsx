import { useRef, useState, type CSSProperties } from "react";
import { MoreHorizontal } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { EditableHeader } from "@/components/EditableHeader";
import { RelativeTimeWithTooltip } from "@/components/relative-time-with-tooltip";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFocusAndSelect } from "@/hooks/useFocusAndSelect";
import { selectedItemClasses } from "@/hooks/useSelection";
import { useProjectMutation } from "@/queries/useProjectMutation";
import { useAllProjectsMutation } from "@/queries/useAllProjectsMutation";
import { ProjectCardMenu } from "@/features/projects/project-card-menu";
import type { ProjectCardActions } from "@/features/projects/project-card/project-card-actions";
import { ProjectCardActionsSheet } from "@/features/projects/project-card/project-card-actions-sheet";
import { useIsMobile } from "@/hooks/useMobile";
import { DeleteProjectDialog } from "@/features/projects/delete-project-dialog";
import { cn } from "@/lib/utils";
import type { Project, ProjectFolder } from "@/types/types";
import { ProjectIcon } from "@/features/projects/project-icon";
import { ProjectCardWorkflowBadge } from "@/features/projects/project-card-workflow-badge";
import { ProjectCardTasksBadge } from "@/features/projects/project-card-tasks-badge";

type Props = {
  project: Project;
  folders: ProjectFolder[];
  dragRef?: (node: HTMLElement | null) => void;
  dragStyle?: CSSProperties;
  dragAttributes?: Record<string, unknown>;
  itemProps?: Record<string, unknown>;
  /** The grip for touch dragging. */
  dragHandle?: React.ReactNode;
  /** In the page's reorder mode (phones): only the grip and the name, and no navigation. */
  reordering?: boolean;
  onReorder?: () => void;
};

export function ProjectCard({
  project,
  folders,
  dragRef,
  dragStyle,
  dragAttributes,
  itemProps,
  dragHandle,
  reordering = false,
  onReorder,
}: Props) {
  const navigate = useNavigate();
  const { updateProject, setPinned, setArchived } = useProjectMutation(
    project.ID,
  );
  const { bulkSetFolder, duplicateProjectConfig } = useAllProjectsMutation();
  const [isEditing, setIsEditing] = useState(false);
  const isMobile = useIsMobile();
  const [actionsOpen, setActionsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const editableRef = useRef<HTMLHeadingElement>(null);

  useFocusAndSelect(editableRef, isEditing);

  const itemOnClick = (itemProps as { onClick?: (e: React.MouseEvent) => void })
    ?.onClick;
  const itemClassName = (itemProps?.className as string | undefined) ?? "";

  const displayName = project.Name !== "" ? project.Name : "New Project";

  const save = (patch: Partial<Project>) =>
    updateProject.mutate(
      { ...project, ...patch },
      { onError: () => toast.error("Failed to update project.") },
    );

  const handleSaveName = (newName: string) => {
    setIsEditing(false);
    if (newName !== project.Name) {
      updateProject.mutate(
        { ...project, Name: newName },
        { onError: () => toast.error("Failed to rename project.") },
      );
    }
  };

  const handleTogglePin = () =>
    setPinned.mutate(!project.Pinned, {
      onError: () => toast.error("Failed to update pin."),
    });

  const handleToggleArchive = () =>
    setArchived.mutate(!project.Archived, {
      onSuccess: () =>
        toast(
          project.Archived
            ? `Restored "${displayName}".`
            : `Archived "${displayName}".`,
        ),
      onError: () => toast.error("Failed to update project."),
    });

  const handleMoveToFolder = (folderId: number) =>
    bulkSetFolder.mutate(
      { ids: [project.ID], folder: folderId },
      { onError: () => toast.error("Failed to move project.") },
    );

  const handleDuplicate = () =>
    duplicateProjectConfig.mutate(project.ID, {
      onSuccess: () => toast(`Duplicated "${displayName}".`),
      onError: () => toast.error("Failed to duplicate project."),
    });

  const actions: ProjectCardActions = {
    project,
    folders,
    // After the menu has closed and handed focus back, or it takes the field's.
    onRename: () => setTimeout(() => setIsEditing(true), 100),
    onIconSelect: (icon) => save({ Icon: icon }),
    onColorSelect: (color) => save({ Color: color }),
    onTogglePin: handleTogglePin,
    onToggleArchive: handleToggleArchive,
    onDuplicate: handleDuplicate,
    onMoveToFolder: handleMoveToFolder,
    onSettings: () =>
      navigate({
        to: "/project/settings/$projectId",
        params: { projectId: String(project.ID) },
        search: { tab: "workflow" },
      }),
    onWorkflow: () =>
      navigate({
        to: "/workflow/$workflowId",
        params: { workflowId: String(project.Workflow) },
      }),
    onDelete: () => setDeleteOpen(true),
  };

  return (
    <>
      <Card
        ref={dragRef}
        style={dragStyle}
        {...dragAttributes}
        {...itemProps}
        data-task-card=""
        data-project-card=""
        className={cn(
          "relative gap-3 rounded-lg py-4 shadow-none hover:bg-accent/30 cursor-pointer",
          reordering && "cursor-default py-1",
          selectedItemClasses(),
          itemClassName,
        )}
        onClick={(e) => {
          itemOnClick?.(e);
          if (e.defaultPrevented) return;
          if (!isEditing && !reordering) {
            navigate({
              to: "/project/$projectId",
              params: { projectId: String(project.ID) },
            });
          }
        }}
      >
        <CardHeader className="relative gap-0.5 px-4 pointer-events-none">
          <CardTitle className="font-medium min-w-0 flex items-center gap-2">
            <ProjectIcon project={project} />

            {isEditing ? (
              <div
                className="pointer-events-auto flex-1 min-w-0"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <EditableHeader
                  ref={editableRef}
                  value={project.Name}
                  setValue={handleSaveName}
                  onBlur={() => setIsEditing(false)}
                  placeholder="New Project"
                  className="text-base font-medium p-0 min-h-0 cursor-text"
                />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 min-w-0">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      className={cn(
                        "text-base truncate",
                        project.Name === "" && "text-muted-foreground",
                      )}
                    >
                      {displayName}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{displayName}</TooltipContent>
                </Tooltip>
              </div>
            )}

            {reordering && (
              <span className="pointer-events-auto ml-auto shrink-0">
                {dragHandle}
              </span>
            )}
          </CardTitle>

          {!reordering && (
            <CardAction className="pointer-events-auto flex items-center gap-0.5">
              {isMobile ? (
                // Pulled into the card's padding, so its touch size doesn't
                // make the card taller.
                <Button
                  variant="ghost"
                  size="icon"
                  className="-my-3 -mr-3 size-11"
                  aria-label="Project options"
                  aria-haspopup="dialog"
                  aria-expanded={actionsOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActionsOpen(true);
                  }}
                >
                  <MoreHorizontal className="size-5" />
                </Button>
              ) : (
                <>
                  {dragHandle}
                  <ProjectCardMenu {...actions} />
                </>
              )}
            </CardAction>
          )}
        </CardHeader>
        {!reordering && (
          <CardFooter className="@container/card-footer px-3 flex gap-2 justify-between">
            <div className="flex min-w-0 gap-1">
              <ProjectCardWorkflowBadge project={project} />
              <ProjectCardTasksBadge project={project} />
            </div>
            <RelativeTimeWithTooltip
              date={project.TimeModified}
              label={
                <span className="@max-[18rem]/card-footer:sr-only">
                  Updated
                </span>
              }
              compact
              className="shrink-0 whitespace-nowrap text-xs"
            />
          </CardFooter>
        )}
      </Card>

      {isMobile && (
        <ProjectCardActionsSheet
          {...actions}
          open={actionsOpen}
          onOpenChange={setActionsOpen}
          onReorder={onReorder}
        />
      )}

      <DeleteProjectDialog
        project={project}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
