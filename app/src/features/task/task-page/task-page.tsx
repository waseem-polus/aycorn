import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useMobile";
import { DRAWER_ICON_BUTTON } from "@/features/drawer-pages/drawer-sizes";
import { TaskContext } from "@/contexts/task/TaskContext";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import {
  EditableTaskName,
  type EditableTaskNameHandle,
} from "@/features/task/header/editable-task-name";
import { useTaskEditorCommands } from "@/features/task/hooks/useTaskEditorCommands";
import { RichEditor } from "@/features/editor/rich-editor";
import { useProjectDetailsQuery } from "@/queries/useProjectDetailsQuery";
import { useTaskMutation } from "@/queries/useTaskMutation";
import type { Task } from "@/types/types";
import type { Value } from "platejs";
import type { PlateEditor } from "platejs/react";
import { serializeMd } from "@platejs/markdown";
import { toast } from "sonner";
import { extractPlainText } from "@/features/task/task-utils";
import { TaskActionsMenu } from "@/features/task/header/task-actions-menu";
import { TaskPageStatusRow } from "@/features/task/task-page/task-page-status-row";
import { TaskSummary } from "@/features/task/shared/task-summary";
import { TaskSidePanel } from "@/features/task/task-page/task-side-panel";
import { TASK_MOBILE_NAV_HEIGHT } from "@/features/task/task-page/task-side-panel/task-mobile-nav";
import { useTaskSidePanel } from "@/features/task/task-page/hooks/useTaskSidePanel";
import { useTaskSidePanelShortcut } from "@/features/task/task-page/hooks/useTaskSidePanelShortcut";
import { useCommitOnLeave } from "@/features/task/task-page/hooks/useCommitOnLeave";
import { useTaskPanelFocus } from "@/features/task/task-page/hooks/useTaskPanelFocus";
import { useTaskCommentShortcut } from "@/features/task/activity/hooks/useTaskCommentShortcut";

export function TaskPage({
  projectId,
  actionsSlot,
}: {
  projectId: number;
  /** Where the ⋯ menu goes on a phone: a spot in the page header. */
  actionsSlot: HTMLElement | null;
}) {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const { SetProject, SetWorkflow, SetStages, SetChecklists, SetTasks } =
    useContext(ProjectContext);
  const { update, updateBody, deleteTask } = useTaskMutation(projectId);
  const panel = useTaskSidePanel();
  const isMobile = useIsMobile();
  const editorRef = useRef<PlateEditor | null>(null);
  // The body as last saved, or as the editor normalised it on mount.
  const savedBodyRef = useRef<Value | null>(null);
  const deletedRef = useRef(false);
  const [editorReady, setEditorReady] = useState(false);
  const nameRef = useRef<EditableTaskNameHandle>(null);
  const propertiesRef = useRef<HTMLElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const { isPending, isFetching, data } = useProjectDetailsQuery(
    projectId,
    "",
    true,
  );

  useEffect(() => {
    if (data && !isPending && !isFetching) {
      SetTasks(data.Tasks);
      SetChecklists(data.Checklists);
      SetProject(data.Project);
      SetWorkflow(data.Workflow);
      SetStages(data.Stages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isFetching, isPending]);

  const handleTaskChanges = (updatedTask: Task) => {
    // A PUT with id 0 targets no row and silently updates nothing.
    if (updatedTask.ID === 0) return;
    update.mutate(updatedTask);
  };

  const handleEditorValueChange = (value: Value) => {
    setTask({ ...task, Body: value });
    if (task.ID !== 0) {
      savedBodyRef.current = value;
      updateBody.mutate({ taskId: task.ID, body: value });
    }
  };

  useCommitOnLeave(() => {
    if (task.ID === 0 || deletedRef.current) return;
    nameRef.current?.commit();
    const body = editorRef.current?.children;
    if (
      body &&
      JSON.stringify(body) !== JSON.stringify(savedBodyRef.current)
    ) {
      updateBody.mutate({ taskId: task.ID, body });
    }
  });

  const handleCopyAsMarkdown = () => {
    if (!editorRef.current) return;
    try {
      const bodyMd = serializeMd(editorRef.current);
      const content = task.Name ? `# ${task.Name}\n\n${bodyMd}` : bodyMd;
      navigator.clipboard.writeText(content);
      toast("Copied as markdown");
    } catch {
      toast.error("Failed to copy as markdown");
    }
  };

  const handleCopyAsPlainText = () => {
    const bodyText = extractPlainText(task.Body);
    const content = task.Name ? `${task.Name}\n\n${bodyText}` : bodyText;
    navigator.clipboard.writeText(content);
    toast("Copied as plain text");
  };

  // The properties live in the side panel's Details tab.
  const { linkRequest } = useTaskEditorCommands({
    onChange: handleTaskChanges,
    nameRef,
    editorRef,
    propertiesRef,
    propertiesOpen: panel.open && panel.tab === "details",
    setPropertiesOpen: (open) =>
      open ? panel.show("details") : panel.setOpen(false),
    // The side panel's own toggle replaces it.
    propertiesToggle: false,
    revealLinks: () => panel.show("links"),
  });
  const panelFocus = useTaskPanelFocus(editorRef);
  useTaskSidePanelShortcut({
    panel,
    focusActiveTab: panelFocus.focusActiveTab,
    releaseFocus: panelFocus.releaseFocus,
  });
  useTaskCommentShortcut({ composerRef, reveal: () => panel.show("activity") });

  const handleDelete = () => {
    const taskName = task.Name === "" ? "Untitled Task" : task.Name;
    deleteTask.mutate(task.ID, {
      onSuccess: () => {
        deletedRef.current = true;
        toast(`Deleted '${taskName}'`);
        window.history.back();
      },
      onError: () => toast.error(`Failed deleting '${taskName}'`),
    });
  };

  if (isPending) {
    return (
      <div className="flex flex-col gap-4 p-3 sm:p-6 max-w-4xl w-full mx-auto">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  const actionsMenu = (
    <TaskActionsMenu
      task={task}
      projectId={projectId}
      onDelete={handleDelete}
      onCopyAsMarkdown={handleCopyAsMarkdown}
      onCopyAsPlainText={handleCopyAsPlainText}
      isEditorReady={editorReady}
      triggerClassName={cn(
        "shrink-0",
        isMobile ? DRAWER_ICON_BUTTON : "self-start",
      )}
    />
  );

  return (
    <div className="flex flex-1 min-h-0 w-full">
      <div
        className="flex-1 min-w-0 overflow-y-auto"
        // On a phone the panel's bottom nav covers the page's last stretch.
        style={isMobile ? { paddingBottom: TASK_MOBILE_NAV_HEIGHT } : undefined}
      >
        <div className="flex flex-col gap-2 w-full max-w-4xl mx-auto p-3 sm:p-6">
          <TaskPageStatusRow />

          <div className="flex items-start gap-1">
            <EditableTaskName
              ref={nameRef}
              onChange={handleTaskChanges}
              leadingIcon="type"
              showIconOnMobile
            />
            {!isMobile && actionsMenu}
          </div>
          {isMobile &&
            actionsSlot &&
            createPortal(actionsMenu, actionsSlot)}

          <TaskSummary fitContainer className="px-1 pb-2" />

          <RichEditor
            key={task.ID}
            onDebounceChange={handleEditorValueChange}
            onEditorReady={(editor) => {
              editorRef.current = editor;
              savedBodyRef.current = editor.children;
              setEditorReady(true);
            }}
            debounceDuration={250}
            initialValue={task.Body && task.Body.length > 0 ? task.Body : []}
            className="px-2"
          />
        </div>
      </div>

      <TaskSidePanel
        open={panel.open}
        onOpenChange={panel.setOpen}
        tab={panel.tab}
        onTabChange={panel.setTab}
        onShow={panel.show}
        onToggle={(tab) => {
          // Focus inside the panel would be lost once it closes.
          if (panel.wouldClose(tab)) panelFocus.releaseFocus();
          panel.toggle(tab);
        }}
        contentRef={panelFocus.contentRef}
        onChange={handleTaskChanges}
        propertiesRef={propertiesRef}
        composerRef={composerRef}
        linkRequest={linkRequest}
      />
    </div>
  );
}
