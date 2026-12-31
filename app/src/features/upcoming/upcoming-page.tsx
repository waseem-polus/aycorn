import { useCallback, useEffect, useMemo } from "react";
import {
  Page,
  PageContent,
  PageHeader,
  PageTitle,
} from "@/components/page/Page";
import { useUpcomingTasksQuery } from "@/features/upcoming/queries/useUpcomingTasksQuery";
import { useUpcomingFilters } from "@/features/upcoming/hooks/useUpcomingFilters";
import { applyClientFilters } from "@/features/upcoming/upcoming-grouping";
import { UpcomingFiltersContext } from "@/features/upcoming/upcoming-filters-context";
import { UpcomingBulkActionsToolbar } from "@/features/upcoming/upcoming-bulk-actions-toolbar";
import { UpcomingSearch } from "@/features/upcoming/upcoming-page/upcoming-search";
import { BoardToolbar } from "@/features/views/board-toolbar";
import { SortPopover } from "@/features/views/board-toolbar/sort-popover";
import { ViewSettingsButton } from "@/features/views/board-toolbar/view-settings-button";
import { AdhocFilterPopover } from "@/features/saved-filters/adhoc-filter/adhoc-filter-popover";
import { SavedFilterBar } from "@/features/saved-filters/saved-filter-bar";
import { useUpcomingConditionSources } from "@/features/upcoming/hooks/useUpcomingConditionSources";
import { GroupByDropdown } from "@/features/upcoming/upcoming-page/group-by-dropdown";
import { UpcomingListView } from "@/features/upcoming/upcoming-page/list-view";
import { UpcomingCalendarView } from "@/features/upcoming/upcoming-page/calendar-view";
import { calendarDateField } from "@/features/calendar/date-field";
import { CalendarProvider } from "@/features/calendar/contexts/calendar-context";
import { CalendarHostProvider } from "@/features/calendar/contexts/calendar-host-context";
import { DndProvider } from "@/features/calendar/contexts/dnd-context";
import { useSharedSelection } from "@/hooks/useSelection";
import { useAllProjectsQuery } from "@/queries/useAllProjectsQuery";
import { useAllWorkflowsQuery } from "@/features/workflows/shared/queries/useAllWorkflowsQuery";
import { useAllStagesQuery } from "@/features/stage/queries/useAllStagesQuery";
import type { GroupingData } from "@/features/views/grouping/task-grouping";
import type { ChecklistTask, Stage } from "@/types/types";
import { useBoardViews } from "@/features/views/hooks/useBoardViews";
import { useViewSourceWire } from "@/features/views/hooks/useViewSourceWire";
import { ViewTabs } from "@/features/views/view-tabs";
import { viewGroupings } from "@/features/views/view-groupings";
import { UpcomingBoardView } from "@/features/upcoming/upcoming-page/board-view";
import { UpcomingMobileMonthView } from "@/features/upcoming/upcoming-page/mobile-month-view";
import { useIsMobile } from "@/hooks/useMobile";

const UPCOMING_BOARD = { surface: "upcoming" } as const;

type Props = {
  /** The view in the URL; any other value shows the first view. */
  viewId: number | undefined;
  setViewId: (viewId: number) => void;
};

export function UpcomingPage({ viewId, setViewId }: Props) {
  const views = useBoardViews(UPCOMING_BOARD, viewId);
  const activeView = views.active;
  const layout = activeView?.Type ?? null;
  const isMobile = useIsMobile();
  // The phone's month view is its own layout, listing the selected day.
  const monthOnPhone = isMobile && layout === "month";
  const filtersApi = useUpcomingFilters(activeView, views);
  const { search, view, conditionWires } = filtersApi;
  const groupByDropdown = layout === "list" && (
    <GroupByDropdown
      {...viewGroupings("list", UPCOMING_BOARD)}
      groupBy={view.groupBy}
      granularity={view.granularity}
      onChange={filtersApi.setGroupBy}
      onGranularityChange={filtersApi.setGranularity}
    />
  );
  const sourceWire = useViewSourceWire(activeView);
  const conditions = useMemo(
    () => [...sourceWire, ...conditionWires],
    [sourceWire, conditionWires],
  );

  const conditionSources = useUpcomingConditionSources();

  const { data: tasks = [], isFetching } = useUpcomingTasksQuery(
    conditions,
    filtersApi.filtersReady && !views.isPending,
  );
  const { data: projects = [] } = useAllProjectsQuery();
  const { data: workflows = [] } = useAllWorkflowsQuery();
  const { data: allStagesData = [] } = useAllStagesQuery();

  const projectById = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.ID, p])),
    [projects],
  );
  const stageById = useMemo<Record<number, Stage>>(
    () => Object.fromEntries(allStagesData.map((s) => [s.ID, s])),
    [allStagesData],
  );
  const allStages = allStagesData;
  const groupingData: GroupingData = useMemo(
    () => ({ projectById, stageById }),
    [projectById, stageById],
  );

  const searched = useMemo(
    () => applyClientFilters(tasks, search),
    [tasks, search],
  );

  // The board and calendar views pass tasks around as bare `ChecklistTask`s,
  // so opening one in the drawer resolves its project through this map.
  const projectIdByTaskId = useMemo(
    () => new Map(tasks.map((t) => [t.ID, t.ProjectID])),
    [tasks],
  );
  const projectIdOf = useCallback(
    (task: ChecklistTask) => projectIdByTaskId.get(task.ID),
    [projectIdByTaskId],
  );

  return (
    <UpcomingFiltersContext.Provider value={filtersApi}>
      <Page>
        <PageHeader breadcrumb={["Upcoming"]} />
        <PageContent>
          <PageTitle
            title="Upcoming"
            description="Tasks across every project. Read, edit, and clear what's scheduled."
          />

            <CalendarProvider events={[]} users={[]} view="month">
              <CalendarHostProvider
                projectId={null}
                dateField={calendarDateField(activeView?.GroupBy ?? null)}
                projectIdOf={projectIdOf}
              >
                <DndProvider tasks={tasks}>
                  <div className="flex flex-col gap-4 flex-1 min-h-0">
                    <BoardToolbar
                      tabs={
                        <ViewTabs
                          api={views}
                          selectedId={activeView?.ID ?? null}
                          onSelect={setViewId}
                          sources={conditionSources}
                        />
                      }
                      search={
                        <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row">
                          <UpcomingSearch
                            isFetching={isFetching}
                            resultCount={searched.length}
                          />
                          {/* Under search on a phone: only lists group, and
                              the header is the same in every view. */}
                          {isMobile && groupByDropdown}
                        </div>
                      }
                      activeFilterCount={filtersApi.activeFilterCount()}
                      viewSettings={
                        <ViewSettingsButton
                          api={views}
                          selectedId={activeView?.ID ?? null}
                          onSelect={setViewId}
                          sources={conditionSources}
                        />
                      }
                      actions={!isMobile && groupByDropdown}
                      sort={<SortPopover api={views} view={activeView} />}
                      adhocFilter={
                        <AdhocFilterPopover api={filtersApi} sources={conditionSources} />
                      }
                      savedFilters={
                        <SavedFilterBar api={filtersApi.saved} sources={conditionSources} />
                      }
                    />

                    {layout === "list" && (
                      <div className="flex flex-col flex-1 min-h-0">
                        <UpcomingListView
                          tasks={searched}
                          stageById={stageById}
                          projectById={projectById}
                          groupingData={groupingData}
                        />
                      </div>
                    )}
                    {layout === "board" && (
                      <UpcomingBoardView
                        tasks={searched}
                        groupBy={view.groupBy}
                        stages={allStages}
                        workflows={workflows}
                        sort={view.sort}
                        sortData={groupingData}
                      />
                    )}
                    {monthOnPhone && (
                      <UpcomingMobileMonthView
                        tasks={searched}
                        stageById={stageById}
                        projectById={projectById}
                      />
                    )}
                    {!monthOnPhone && (layout === "month" || layout === "week") && (
                      <div className="flex flex-col flex-1 min-h-0">
                        <UpcomingCalendarView tasks={searched} layout={layout} />
                      </div>
                    )}
                  </div>
                </DndProvider>
              </CalendarHostProvider>
            </CalendarProvider>

          {/* Bulk actions toolbar — must be inside PageContent to access SelectionContext */}
          <UpcomingBulkActionsToolbar tasks={tasks} />
          <ClearSelectionOnViewChange viewId={activeView?.ID ?? null} />
        </PageContent>
      </Page>
    </UpcomingFiltersContext.Provider>
  );
}

/**
 * A selection carried over to another view could include tasks it doesn't show,
 * or float the bulk toolbar over a surface with no multi-select (the week view).
 * Lives in its own component because `useSharedSelection` needs the
 * `SelectionContext` that `PageContent` provides.
 */
function ClearSelectionOnViewChange({ viewId }: { viewId: number | null }) {
  const { clearSelection } = useSharedSelection();
  useEffect(() => {
    clearSelection();
  }, [viewId, clearSelection]);
  return null;
}
