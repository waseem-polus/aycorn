import { useContext, useRef } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/useMobile";
import { useRegisterCommands } from "@/features/command-palette/hooks/useRegisterCommands";
import { ProjectChecklists } from "@/components/project/views/project-checklists";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskProvider } from "@/contexts/task/TaskProvider";
import { useProjectFiltersContext } from "@/features/project-filters/project-filters-context";
import { AdhocFilterPopover } from "@/features/saved-filters/adhoc-filter/adhoc-filter-popover";
import { SavedFilterBar } from "@/features/saved-filters/saved-filter-bar";
import { NewTaskEditorDrawer } from "@/features/task/new-task-editor-drawer";
import type { ConditionOptionSources } from "@/features/task-filters/conditions/condition-builder-context";
import { BoardToolbar } from "@/features/views/board-toolbar";
import { SortPopover } from "@/features/views/board-toolbar/sort-popover";
import { ViewSettingsButton } from "@/features/views/board-toolbar/view-settings-button";
import type { BoardViewsAPI } from "@/features/views/hooks/useBoardViews";
import { ViewTabs } from "@/features/views/view-tabs";

type Props = {
  views: BoardViewsAPI;
  selectedId: number | null;
  onSelect: (id: number) => void;
  sources: ConditionOptionSources;
  setTaskDrawerOpen: (open: boolean) => void;
};

/** The project page's views, search, filters and actions, in the shared board layout. */
export function ProjectBoardToolbar({
  views,
  selectedId,
  onSelect,
  sources,
  setTaskDrawerOpen,
}: Props) {
  const filtersApi = useProjectFiltersContext();
  const { Tasks } = useContext(ProjectContext);
  const newTaskRef = useRef<HTMLElement>(null);
  const isMobile = useIsMobile();
  const view = views.views.find((v) => v.ID === selectedId) ?? null;

  useRegisterCommands([
    {
      id: "project.task.create",
      title: "Create task",
      group: "Project",
      icon: PlusIcon,
      keywords: ["new", "add"],
      // Presses New Task, so it creates the task and opens its drawer the same way.
      run: () => newTaskRef.current?.click(),
    },
  ]);

  return (
    <BoardToolbar
      tabs={
        <ViewTabs
          api={views}
          selectedId={selectedId}
          onSelect={onSelect}
          sources={sources}
        />
      }
      search={{
        value: filtersApi.search,
        onChange: filtersApi.setSearch,
        placeholder: "Filter Tasks...",
        count: Tasks.length,
      }}
      activeFilterCount={filtersApi.activeFilterCount()}
      viewSettings={
        <ViewSettingsButton
          api={views}
          selectedId={selectedId}
          onSelect={onSelect}
          sources={sources}
        />
      }
      actions={
        <>
          <ProjectChecklists />
          <TaskProvider>
            <NewTaskEditorDrawer
              setTaskDrawerOpen={setTaskDrawerOpen}
              triggerRef={newTaskRef}
            >
              {isMobile ? (
                <Button size="icon" aria-label="New Task">
                  <PlusIcon />
                </Button>
              ) : undefined}
            </NewTaskEditorDrawer>
          </TaskProvider>
        </>
      }
      sort={
        <SortPopover api={views} view={view} />
      }
      adhocFilter={<AdhocFilterPopover api={filtersApi} sources={sources} />}
      savedFilters={<SavedFilterBar api={filtersApi.saved} sources={sources} />}
    />
  );
}
