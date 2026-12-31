import { useContext, useMemo } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { splitCalendarEvents } from "@/features/calendar/date-field";
import { MobileMonth } from "@/features/calendar/views/monthView/mobile-month";
import { TaskRow } from "@/features/task/task-row";
import { applySort } from "@/features/views/grouping/task-sorting";
import type { BoardView } from "@/features/views/view-types";

/** A project's month on a phone, its days listed in the view's sort order. */
export function ProjectMobileMonth({ view }: { view: BoardView }) {
  const { Project, Tasks, Stages, Checklists } = useContext(ProjectContext);
  const { dateField } = useCalendarHost();
  const stagesById = useMemo(
    () => new Map(Stages.map((s) => [s.ID, s])),
    [Stages],
  );
  const tasks = useMemo(() => {
    const { singleDayEvents, multiDayEvents } = splitCalendarEvents(
      Tasks,
      dateField,
    );
    // Longest-running first, unless the view sorts them otherwise.
    return applySort([...multiDayEvents, ...singleDayEvents], view.Sort, {
      projectById: { [Project.ID]: Project },
      stageById: Object.fromEntries(Stages.map((s) => [s.ID, s])),
    });
  }, [Tasks, dateField, view.Sort, Project, Stages]);

  return (
    <MobileMonth
      tasks={tasks}
      renderRow={(task, footer) => (
        <TaskRow
          task={task}
          stage={stagesById.get(task.Stage)}
          showChecklist={Checklists.length > 1}
          footer={footer}
        />
      )}
    />
  );
}
