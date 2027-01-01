import { createFileRoute } from "@tanstack/react-router";
import {
  Page,
  PageContent,
  PageHeader,
} from "@/components/page/Page";
import { FiltersPage } from "@/features/saved-filters/filters-page";

export const Route = createFileRoute("/filters")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Page>
      <PageHeader
        breadcrumb={["Saved filters"]}
        description="Named filters you can pin to views and toggle on top of them."
      />
      <PageContent>
        <FiltersPage />
      </PageContent>
    </Page>
  );
}
