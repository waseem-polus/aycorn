import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "@tanstack/react-router";
import { useContext, useState } from "react";
import { ProjectActionsSheet } from "@/components/project/pageHeader/project-dropdown-menu/project-actions-sheet";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { useIsMobile } from "@/hooks/useMobile";
import {
  Ellipsis,
  PinIcon,
  PinOffIcon,
  SettingsIcon,
  TextCursorInputIcon,
  Trash2Icon,
  WorkflowIcon,
} from "lucide-react";
import { useProjectMutation } from "@/queries/useProjectMutation";
import { toast } from "sonner";

type ProjectDropdownMenuProps = {
  onRenameClick: () => void;
  onDeleteClick: () => void;
};

/** The project's ⋯ menu. On a phone it opens an action sheet (`ProjectActionsSheet`) instead. */
export function ProjectDropdownMenu({
  onRenameClick,
  onDeleteClick,
}: ProjectDropdownMenuProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const { Project } = useContext(ProjectContext);

  // Pinning is membership in pinned_project, not a column on project, so it
  // can't go through updateProject.
  const { setPinned } = useProjectMutation(Project.ID);
  const togglePin = () =>
    setPinned.mutate(!Project.Pinned, {
      onError: () => toast.error("Failed to update pin."),
    });

  const openSettings = () =>
    navigate({
      to: "/project/settings/$projectId",
      params: { projectId: Project.ID.toString() },
      search: (prev) => ({
        ...prev,
        tab: (prev as { tab?: string }).tab ?? "workflow",
      }),
    });
  const openWorkflow = () =>
    navigate({
      to: "/workflow/$workflowId",
      params: { workflowId: Project.Workflow.toString() },
    });

  if (isMobile) {
    return (
      <>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 text-muted-foreground"
          aria-label="Project actions"
          aria-haspopup="dialog"
          onClick={() => setSheetOpen(true)}
        >
          <Ellipsis className="size-5" />
        </Button>
        <ProjectActionsSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          pinned={Project.Pinned}
          onRename={onRenameClick}
          onTogglePin={togglePin}
          onOpenSettings={openSettings}
          onOpenWorkflow={openWorkflow}
          onDelete={onDeleteClick}
        />
      </>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="data-[state=open]:bg-muted text-muted-foreground size-8"
          size="icon-sm"
          aria-label="Project actions"
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuItem onSelect={onRenameClick}>
          <TextCursorInputIcon className="text-muted-foreground" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={togglePin}>
          {Project.Pinned ? (
            <PinOffIcon className="text-muted-foreground" />
          ) : (
            <PinIcon className="text-muted-foreground" />
          )}
          {Project.Pinned ? "Unpin" : "Pin"}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={openSettings}>
          <SettingsIcon className="text-muted-foreground" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openWorkflow}>
          <WorkflowIcon className="text-muted-foreground" />
          Workflow
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onSelect={onDeleteClick}>
          <Trash2Icon className="text-muted-foreground" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
