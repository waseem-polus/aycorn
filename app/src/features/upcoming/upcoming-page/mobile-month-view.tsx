import { useMemo } from "react";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { splitCalendarEvents } from "@/features/calendar/date-field";
import { MobileMonth } from "@/features/calendar/views/monthView/mobile-month";
import { useUpcomingFiltersContext } from "@/features/upcoming/upcoming-filters-context";
import { UpcomingTaskRow } from "@/features/upcoming/upcoming-task-row";
import { applySort } from "@/features/views/grouping/task-sorting";
import type { Project, Stage, TaskWithProject } from "@/types/types";

type Props = {
  tasks: TaskWithProject[];
  stageById: Record<number, Stage>;
  projectById: Record<number, Project>;
};

/** /upcoming's month on a phone, its days listed in the view's sort order. */
export function UpcomingMobileMonthView({
  tasks,
  stageById,
  projectById,
}: Props) {
  const { dateField } = useCalendarHost();
  const { view } = useUpcomingFiltersContext();
  const sorted = useMemo(() => {
    const { singleDayEvents, multiDayEvents } = splitCalendarEvents(
      tasks,
      dateField,
    );
    // Longest-running first, unless the view sorts them otherwise.
    return applySort([...multiDayEvents, ...singleDayEvents], view.sort, {
      projectById,
      stageById,
    });
  }, [tasks, dateField, view.sort, projectById, stageById]);

  return (
    <MobileMonth
      tasks={sorted}
      renderRow={(task, footer) => (
        <UpcomingTaskRow
          task={task}
          stageById={stageById}
          project={projectById[task.ProjectID]}
          footer={footer}
        />
      )}
    />
  );
}
