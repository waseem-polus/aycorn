import { Page, PageContent, PageHeader } from "@/components/page/Page";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProjectProvider } from "@/contexts/project/ProjectProvider";
import { ProjectDetails } from "@/components/project/project-details";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { useContext } from "react";

export const Route = createFileRoute("/project/$projectId")({
  component: RouteComponent,
  // A view id; anything else (including the old "list"/"kanban" names)
  // falls back to the project's first view.
  // `new` marks a just-created project, so its name takes focus.
  validateSearch: (
    search: Record<string, unknown>,
  ): { view?: number; new?: boolean } => {
    const view = Number(search.view);
    return {
      view: Number.isInteger(view) && view > 0 ? view : undefined,
      new: search.new === true || undefined,
    };
  },
});

function ProjectPageHeader() {
  const { Project } = useContext(ProjectContext);
  return (
    <PageHeader breadcrumb={[{ label: "Projects", to: "/" }, Project.Name]} />
  );
}

function RouteComponent() {
  const { projectId } = Route.useParams();
  const { view, new: isNew } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const setView = (viewId: number) => navigate({ search: { view: viewId } });
  // Dropped from the URL once used, so a reload or Back doesn't refocus.
  const clearNew = () =>
    navigate({
      search: (prev) => ({ ...prev, new: undefined }),
      replace: true,
    });

  return (
    <ProjectProvider>
      <Page>
        <ProjectPageHeader />
        <PageContent>
          <ProjectDetails
            projectId={Number.parseInt(projectId)}
            viewId={view}
            setViewId={setView}
            focusName={isNew}
            onNameFocused={clearNew}
          />
        </PageContent>
      </Page>
    </ProjectProvider>
  );
}
