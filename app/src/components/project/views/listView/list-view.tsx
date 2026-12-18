import { Empty, EmptyDescription } from "@/components/ui/empty";
import React, { useContext } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import type { BoardView } from "@/features/views/view-types";
import { GroupedTaskList } from "./list-view/grouped-task-list";
import { applySort } from "@/features/views/grouping/task-sorting";
import { useRestoredScroll } from "@/features/navigation/useRestoredScroll";
import { TaskRow } from "@/features/task/task-row";

/** A project's tasks as rows: flat, or grouped when the view sets a grouping. */
export function ListView({ view }: { view: BoardView }) {
  const { Project, Tasks: allTasks, Stages, Checklists } = useContext(ProjectContext);
  const scrollRef = useRestoredScroll(`list-${view.ID}`);
  const stagesById = React.useMemo(
    () => new Map(Stages.map((s) => [s.ID, s])),
    [Stages],
  );
  const Tasks = React.useMemo(
    () =>
      applySort(allTasks, view.Sort, {
        projectById: { [Project.ID]: Project },
        stageById: Object.fromEntries(Stages.map((s) => [s.ID, s])),
      }),
    [allTasks, view.Sort, Project, Stages],
  );

  return (
    <div className="h-full box-border flex flex-col gap-2 overflow-visible">
      <div ref={scrollRef} className="h-full min-h-0 overflow-auto">
        {view.GroupBy ? (
          <GroupedTaskList view={view} groupBy={view.GroupBy} />
        ) : Tasks.length > 0 ? (
          <div className="rounded-lg border border-border">
            {Tasks.map((task) => (
              <TaskRow
                key={task.ID}
                task={task}
                stage={stagesById.get(task.Stage)}
                showChecklist={Checklists.length > 1}
              />
            ))}
          </div>
        ) : (
          <Empty>
            <EmptyDescription>No Tasks Found</EmptyDescription>
          </Empty>
        )}
      </div>
    </div>
  );
}
