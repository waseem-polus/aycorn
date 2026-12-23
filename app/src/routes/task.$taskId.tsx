import { createFileRoute } from "@tanstack/react-router";
import { Page, PageContent, PageHeader } from "@/components/page/Page";
import { ProjectProvider } from "@/contexts/project/ProjectProvider";
import { TaskProvider } from "@/contexts/task/TaskProvider";
import { TaskPage } from "@/features/task/task-page/task-page";
import { useTaskQuery } from "@/queries/useTaskQuery";
import { useContext, useState } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/task/$taskId")({
  component: RouteComponent,
});

function TaskPageHeader({
  projectId,
  actionsRef,
}: {
  projectId: number;
  actionsRef: (element: HTMLDivElement | null) => void;
}) {
  const { Project } = useContext(ProjectContext);
  const { state: task } = useContext(TaskContext);

  return (
    <PageHeader
      breadcrumb={[
        { label: "Projects", to: "/" },
        {
          label: Project.Name || "Project",
          to: "/project/$projectId",
          params: { projectId: String(projectId) },
        },
        task.Name || "Task",
      ]}
    >
      {/* The task page puts its ⋯ menu here on a phone. */}
      <div ref={actionsRef} className="contents" />
    </PageHeader>
  );
}

function RouteComponent() {
  const { taskId } = Route.useParams();
  const { data: task, isFetchedAfterMount } = useTaskQuery(Number(taskId));
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);

  // TaskProvider and the editor seed once, so never from a cached copy: it can
  // predate the last edits, and typing in it would save the old body over them.
  if (!isFetchedAfterMount || !task) {
    return (
      <Page>
        <PageHeader
          breadcrumb={[{ label: "Projects", to: "/" }, "Loading..."]}
        />
        <PageContent>
          <div className="flex flex-col gap-4 max-w-4xl w-full">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </PageContent>
      </Page>
    );
  }

  return (
    <ProjectProvider>
      {/*
        TaskProvider seeds its state once, so it must remount whenever the
        task it shows changes: when the route moves to another task (e.g. the
        browser's back button to a cached task, which skips the loading state),
        and when this task moves to another project (else it keeps pointing at
        the old project's stage and checklist).
      */}
      <TaskProvider key={`${task.ID}-${task.ProjectID}`} defaultState={task}>
        <Page>
          <TaskPageHeader
            projectId={task.ProjectID}
            actionsRef={setActionsSlot}
          />
          <PageContent flush>
            <TaskPage
              projectId={task.ProjectID}
              actionsSlot={actionsSlot}
            />
          </PageContent>
        </Page>
      </TaskProvider>
    </ProjectProvider>
  );
}
