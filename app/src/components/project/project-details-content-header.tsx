import { useContext, useEffect, useRef, useState } from "react";
import { PageHeaderActions } from "@/components/page/Page";
import { useFocusAndSelect } from "@/hooks/useFocusAndSelect";
import { EditableProjectName } from "@/components/project/editable-project-name";
import { ProjectIconPicker } from "@/features/projects/project-icon-picker";
import { ProjectDropdownMenu } from "@/components/project/pageHeader/project-dropdown-menu";
import { DeleteProjectDialog } from "@/components/project/pageHeader/delete-project-dialog";
import { useProjectPageCommands } from "@/features/projects/hooks/useProjectPageCommands";
import { SwitchWorkflowDialog } from "@/features/settings/project-workflow/switch-workflow-dialog";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TOOLBAR_TOUCH_SIZING } from "@/features/drawer-pages/drawer-sizes";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";

export function ProjectContentHeader({
  focusName,
  onNameFocused,
}: {
  focusName?: boolean;
  onNameFocused?: () => void;
}) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const editableRef = useRef<HTMLHeadingElement>(null);
  const focusAndSelect = useFocusAndSelect(editableRef);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const { Project } = useContext(ProjectContext);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!focusName) return;
    focusAndSelect();
    onNameFocused?.();
  }, [focusName, focusAndSelect, onNameFocused]);

  const actionsMenu = (
    <ProjectDropdownMenu
      onRenameClick={() => setTimeout(focusAndSelect, 0)}
      onDeleteClick={() => setIsDeleteDialogOpen(true)}
    />
  );

  const workflowSwitch = useProjectPageCommands({
    onRename: focusAndSelect,
    onChangeIcon: () => setIconPickerOpen(true),
    onDelete: () => setIsDeleteDialogOpen(true),
  });

  return (
    <>
      <div
        className={cn(
          "flex items-center gap-2",
          isMobile && TOOLBAR_TOUCH_SIZING,
        )}
      >
        <ProjectIconPicker
          open={iconPickerOpen}
          onOpenChange={setIconPickerOpen}
        />

        <EditableProjectName ref={editableRef} />

        {!isMobile && actionsMenu}
      </div>

      {isMobile && <PageHeaderActions>{actionsMenu}</PageHeaderActions>}

      <DeleteProjectDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />

      {workflowSwitch.switchTarget && (
        <SwitchWorkflowDialog
          open
          onOpenChange={(next) => !next && workflowSwitch.closeSwitchDialog()}
          projectId={Project.ID}
          currentWorkflowName={workflowSwitch.currentWorkflowName}
          fromStages={workflowSwitch.currentStages}
          target={workflowSwitch.switchTarget}
        />
      )}
    </>
  );
}
