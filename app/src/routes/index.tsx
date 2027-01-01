import {
  Page,
  PageContent,
  PageHeader,
} from "@/components/page/Page";
import { createFileRoute } from "@tanstack/react-router";
import { ProjectsPage } from "@/features/projects/projects-page";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Page>
      <PageHeader
        breadcrumb={["Projects"]}
        description="Manage and organize all your active projects."
      />
      <PageContent>
        <ProjectsPage />
      </PageContent>
    </Page>
  );
}
