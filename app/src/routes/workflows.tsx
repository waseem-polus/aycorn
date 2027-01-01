import {
  Page,
  PageContent,
  PageHeader,
} from "@/components/page/Page";
import { createFileRoute } from "@tanstack/react-router";
import { useAllWorkflowsQuery } from "@/features/workflows/shared/queries/useAllWorkflowsQuery";
import { WorkflowsGrid } from "@/features/workflows/list/workflows-grid";
import { WorkflowsBulkActionsToolbar } from "@/features/workflows/list/workflows-bulk-actions-toolbar";

export const Route = createFileRoute("/workflows")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data, isFetching } = useAllWorkflowsQuery();

  return (
    <Page>
      <PageHeader
        breadcrumb={["Workflows"]}
        description="Reusable stage sequences. Assign one to any project."
      />
      <PageContent>
        <WorkflowsGrid workflows={data ?? []} isFetching={isFetching} />
        <WorkflowsBulkActionsToolbar />
      </PageContent>
    </Page>
  );
}
