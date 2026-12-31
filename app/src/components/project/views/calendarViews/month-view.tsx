import { useContext, useMemo } from "react";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { CalendarMonthView } from "@/features/calendar/views/monthView";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { splitCalendarEvents } from "@/features/calendar/date-field";
import { DateNavigator } from "@/features/calendar/header/date-navigator";
import { Suspense } from "react";
import { MonthViewSkeleton } from "@/features/calendar/skeletons/month-view-skeleton";
import { ProjectMobileMonth } from "@/components/project/views/calendarViews/project-mobile-month";
import { useIsMobile } from "@/hooks/useMobile";
import type { BoardView } from "@/features/views/view-types";

export function MonthView({ view }: { view: BoardView }) {
  const { Tasks } = useContext(ProjectContext);
  const isMobile = useIsMobile();
  const { dateField } = useCalendarHost();
  const { singleDayEvents, multiDayEvents } = useMemo(
    () => splitCalendarEvents(Tasks, dateField),
    [Tasks, dateField],
  );

  if (isMobile) return <ProjectMobileMonth view={view} />;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      <DateNavigator view="month" />

      <div className="div flex gap-2 h-full min-h-0 overflow-hidden">
        <Suspense fallback={<MonthViewSkeleton />}>
          <CalendarMonthView
            singleDayEvents={singleDayEvents}
            multiDayEvents={multiDayEvents}
          />
        </Suspense>
      </div>
    </div>
  );
}
