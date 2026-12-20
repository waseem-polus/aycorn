import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useContext, useRef, useState } from "react";
import { TaskContext } from "@/contexts/task/TaskContext";
import {
  EditableTaskName,
  type EditableTaskNameHandle,
} from "@/features/task/header/editable-task-name";
import { useTaskMutation } from "@/queries/useTaskMutation";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import type { Task } from "@/types/types";
import { useIsMobile } from "@/hooks/useMobile";
import { RichEditor } from "@/features/editor/rich-editor";
import { TaskEditorHeader } from "@/features/task/header/task-editor-header";
import { TaskPropertiesList } from "@/features/task/properties/task-properties-list";
import type { Value } from "platejs";
import type { PlateEditor } from "platejs/react";
import { serializeMd } from "@platejs/markdown";
import { toast } from "sonner";
import { useTaskBodyQuery } from "@/queries/useTaskQuery";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { extractPlainText } from "@/features/task/task-utils";
import { TaskRelationshipsCard } from "@/features/task/relationships/task-relationships-card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import RelativePlannedDateBadge from "./properties/relative-planned-date-badge";
import TaskPriorityIcon from "./properties/icons/TaskPriorityIcon";
import { useNavigate } from "@tanstack/react-router";
import { CommandScopeContext } from "@/features/command-palette/command-scope-context";
import { useTaskEditorCommands } from "@/features/task/hooks/useTaskEditorCommands";
import { EnclosingTaskDrawerContext } from "@/features/task/task-drawer/enclosing-task-drawer-context";
import { TaskLocation } from "@/features/task/task-drawer/task-location";
import {
  DrawerSubPageHost,
  type DrawerSubPageHostHandle,
} from "@/features/drawer-pages/drawer-sub-page-host";
import {
  DRAWER_ICON_BUTTON,
  DRAWER_TOUCH_SIZING,
} from "@/features/drawer-pages/drawer-sizes";

export default function TaskEditorDrawer({
  children,
  onOpenChange = () => {},
  defaultOpen = false,
}: {
  /** The trigger. Omit for a drawer opened programmatically via `defaultOpen`. */
  children?: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(defaultOpen);
  const [propertiesOpen, setPropertiesOpen] = useState(true);
  const editorRef = useRef<PlateEditor | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  const nameRef = useRef<EditableTaskNameHandle>(null);
  const propertiesRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  // The body as it was last persisted (or as the editor normalised it on mount).
  // Only used to decide whether the close-flush has anything to write.
  const savedBodyRef = useRef<Value | null>(null);
  // On a phone, property pickers open as pages over the drawer (DrawerSelect).
  const subPageHost = useRef<DrawerSubPageHostHandle>(null);

  const { state: task, setState: setTask } = useContext(TaskContext);
  const { Project, Stages } = useContext(ProjectContext);
  const { update, updateBody } = useTaskMutation(Project.ID);

  const handleTaskChanges = (updatedTask: Task) => {
    // The task row doesn't exist yet (create still in flight), or the context
    // has already been reset by a close. Either way a PUT would target id 0 and
    // silently update nothing — the local state change is enough.
    if (updatedTask.ID === 0) return;
    update.mutate(updatedTask);
  };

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

  const { isPending, isFetching, data } = useTaskBodyQuery(task.ID, open);
  const handleEditorValueChange = (value: Value) => {
    setTask({ ...task, Body: value });
    if (task.ID !== 0) {
      savedBodyRef.current = value;
      updateBody.mutate({ taskId: task.ID, body: value });
    }
  };

  // Closing the drawer is the commit point for anything still pending: the
  // title (which otherwise only saves on a blur that fires too late) and the
  // body (whose 250ms debounce would never fire). Must run before the wrapper's
  // onOpenChange, which is what resets the task context on the new-task drawer.
  const commitPendingEdits = () => {
    nameRef.current?.commit();

    const editor = editorRef.current;
    if (!editor || task.ID === 0) return;
    // Compare against the editor's own baseline rather than the fetched body:
    // the plugins normalise on mount (an empty body gains a trailing
    // paragraph), so comparing to the raw fetched value would write on every
    // close even when the body was never touched.
    const body = editor.children;
    if (JSON.stringify(body) !== JSON.stringify(savedBodyRef.current)) {
      updateBody.mutate({ taskId: task.ID, body });
    }
  };

  const stage = Stages.find((s) => s.ID === task.Stage)!;

  const handleOpenChange = (open: boolean) => {
    if (!open) commitPendingEdits();
    setOpen(open);
    onOpenChange(open);
    setPropertiesOpen(!isMobile || task.ID === 0);
    if (!open) {
      editorRef.current = null;
      setEditorReady(false);
    }
  };

  const enclosingDrawer = { close: () => handleOpenChange(false) };

  // Create drawers stay mounted while closed, so only the open one registers.
  const { linkRequest } = useTaskEditorCommands({
    onChange: handleTaskChanges,
    nameRef,
    editorRef,
    propertiesRef,
    propertiesOpen,
    setPropertiesOpen,
    onOpenFullPage:
      task.ID === 0
        ? undefined
        : () => {
            const taskId = String(task.ID);
            handleOpenChange(false);
            navigate({ to: "/task/$taskId", params: { taskId } });
          },
    scope: "overlay",
    enabled: open,
  });

  const content = (
    <>
      <TaskEditorHeader
        setOpen={setOpen}
        onCopyAsMarkdown={handleCopyAsMarkdown}
        onCopyAsPlainText={handleCopyAsPlainText}
        isEditorReady={editorReady}
        taskStage={stage}
      />
      <div
        className="flex-1 min-h-0 overflow-y-auto"
        data-vaul-no-drag
        onWheel={(e) => e.stopPropagation()}
      >
        <Collapsible open={propertiesOpen} onOpenChange={setPropertiesOpen}>
          <div className="flex items-start gap-1 mx-3 sm:mx-6 mt-3 sm:mt-6">
            <EditableTaskName
              ref={nameRef}
              onChange={handleTaskChanges}
              leadingIcon="type"
            />
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={
                  propertiesOpen ? "Hide properties" : "Show properties"
                }
                className={cn(
                  "shrink-0 self-start",
                  isMobile && cn(DRAWER_ICON_BUTTON, "-mt-1"),
                )}
              >
                <ChevronDown
                  className={cn(
                    "transition-transform duration-200",
                    propertiesOpen && "rotate-180",
                  )}
                />
              </Button>
            </CollapsibleTrigger>
          </div>
          {/* The summary collapses in step with the properties below it
                  (grid-rows 0fr↔1fr animates to the row's natural height),
                  so the two trade places instead of the summary popping. */}
          <div
            inert={propertiesOpen}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
              propertiesOpen
                ? "grid-rows-[0fr] opacity-0"
                : "grid-rows-[1fr] opacity-100",
            )}
          >
            <div className="overflow-hidden min-h-0">
              <div className="flex flex-wrap items-center gap-1.5 mx-3 sm:mx-6 pb-2">
                {/* A phone shows the priority in the header instead. */}
                <Tooltip>
                  <TooltipTrigger
                    aria-label={`${task.Priority} Priority`}
                    className="hidden sm:flex"
                  >
                    <TaskPriorityIcon variant={task.Priority} />
                  </TooltipTrigger>
                  <TooltipContent>{task.Priority} Priority</TooltipContent>
                </Tooltip>

                <TaskLocation />

                <Badge
                  variant={task.Assignee !== "" ? "secondary" : "outline"}
                  className={
                    task.Assignee !== "" ? "" : "text-muted-foreground"
                  }
                >
                  <User className="size-2" />
                  {task.Assignee !== "" ? task.Assignee : "—"}
                </Badge>

                <RelativePlannedDateBadge
                  start={task.TimePlannedStart}
                  end={task.TimePlannedEnd}
                  overdue={
                    task.TimePlannedStart !== null &&
                    new Date(task.TimePlannedEnd ?? task.TimePlannedStart) <
                      new Date() &&
                    stage.Type !== "done"
                  }
                />
              </div>
            </div>
          </div>
          {/* The animated element carries no padding, border or margin:
                  those can't shrink to height 0, so they'd snap at the ends. */}
          <CollapsibleContent className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0">
            <section
              ref={propertiesRef}
              className={cn(
                "flex flex-col gap-2 border mx-3 sm:mx-6 mb-2 pl-3 p-2 sm:p-5 rounded-lg",
                // Touch-sized property controls on a phone.
                isMobile && DRAWER_TOUCH_SIZING,
              )}
            >
              <TaskPropertiesList onChange={handleTaskChanges} />

              <Separator orientation="horizontal" className="my-2" />

              <TaskRelationshipsCard linkRequest={linkRequest} />
            </section>
          </CollapsibleContent>
        </Collapsible>

        {open &&
        (task.ID === 0 || (data !== undefined && !isFetching && !isPending)) ? (
          <div data-vaul-no-drag>
            <RichEditor
              key={`${task.ID}-${open}`}
              onDebounceChange={handleEditorValueChange}
              onEditorReady={(editor) => {
                editorRef.current = editor;
                savedBodyRef.current = editor.children;
                setEditorReady(true);
              }}
              debounceDuration={250}
              initialValue={data}
            />
          </div>
        ) : (
          <div className="flex w-full flex-col gap-2 py-4 px-8">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
      </div>
    </>
  );

  return (
    <Drawer
      handleOnly={!isMobile}
      repositionInputs={!isMobile}
      direction={isMobile ? "bottom" : "right"}
      open={open}
      onOpenChange={handleOpenChange}
    >
      {children && <DrawerTrigger asChild>{children}</DrawerTrigger>}
      <DrawerContent
        className="md:min-w-3xl p-0 overflow-x-visible box-border rounded-lg data-[vaul-drawer-direction=bottom]:h-[calc(100dvh-var(--header-height))] data-[vaul-drawer-direction=bottom]:max-h-dvh"
        // Escape closes an open picker page before the drawer.
        onEscapeKeyDown={(e) => {
          if (subPageHost.current?.closeSubPage()) e.preventDefault();
        }}
      >
        {/* Commands from inside the drawer (its actions menu) list first. */}
        <CommandScopeContext.Provider value="overlay">
          <EnclosingTaskDrawerContext.Provider value={enclosingDrawer}>
            {/* Desktop keeps its popovers, so only a phone hosts pages. */}
            {isMobile ? (
              <DrawerSubPageHost ref={subPageHost}>{content}</DrawerSubPageHost>
            ) : (
              content
            )}
          </EnclosingTaskDrawerContext.Provider>
        </CommandScopeContext.Provider>
      </DrawerContent>
    </Drawer>
  );
}
