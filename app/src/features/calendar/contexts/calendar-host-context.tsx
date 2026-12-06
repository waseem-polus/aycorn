import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  isReschedulable,
  type CalendarDateField,
} from "@/features/calendar/date-field";
import type { ChecklistTask } from "@/types/types";

/**
 * What the surface hosting a calendar view has to supply.
 *
 * The calendar views are mounted by two very different surfaces: the project
 * page, which has a single ambient project, and /upcoming, which is
 * cross-project. Everything that differs between them lives here so the views
 * themselves stay project-agnostic.
 */
export type CalendarHost = {
  /**
   * Cache/mutation target for drag-reschedule. `null` on cross-project
   * surfaces, where there is no single project to optimistically patch.
   */
  projectId: number | null;

  /**
   * Which task date the shown calendar view places tasks by (its grouping).
   * Defaults to planned. Any other date is history, so the calendar turns
   * read-only: no drag, resize or create.
   */
  dateField?: CalendarDateField;

  /**
   * Per-day create affordance. Omitted by surfaces that don't support creating
   * tasks (/upcoming), in which case day cells render no create control.
   */
  renderDayCreate?: (date: Date) => ReactNode;

  /** The week grid's per-slot create affordance; omitted like `renderDayCreate`. */
  renderSlotCreate?: (
    date: Date,
    startTime: { hour: number; minute: number },
  ) => ReactNode;

  /**
   * Told whenever a per-day/per-slot create drawer opens or closes, so the host
   * can pause background refetches that would reset the half-filled form.
   */
  onCreateDrawerOpenChange?: (open: boolean) => void;

  /**
   * Resolves the project a task belongs to, for opening it in the task drawer.
   * Cross-project surfaces (/upcoming) supply it; omitted on the project page,
   * where the ambient `ProjectContext` already names the project.
   */
  projectIdOf?: (task: ChecklistTask) => number | undefined;
};

/** The host as calendar components read it, with the date field resolved. */
type ResolvedCalendarHost = CalendarHost & {
  dateField: CalendarDateField;
  /** Whether tasks can be dragged, resized and created on this calendar. */
  reschedulable: boolean;
};

const defaultHost: ResolvedCalendarHost = {
  projectId: null,
  dateField: "timePlanned",
  reschedulable: true,
};

const CalendarHostContext = createContext<ResolvedCalendarHost>(defaultHost);

export function CalendarHostProvider({
  children,
  projectId,
  dateField = "timePlanned",
  renderDayCreate,
  renderSlotCreate,
  onCreateDrawerOpenChange,
  projectIdOf,
}: CalendarHost & { children: ReactNode }) {
  const host = useMemo(
    () => ({
      projectId,
      dateField,
      reschedulable: isReschedulable(dateField),
      renderDayCreate,
      renderSlotCreate,
      onCreateDrawerOpenChange,
      projectIdOf,
    }),
    [
      projectId,
      dateField,
      renderDayCreate,
      renderSlotCreate,
      onCreateDrawerOpenChange,
      projectIdOf,
    ],
  );
  return (
    <CalendarHostContext.Provider value={host}>
      {children}
    </CalendarHostContext.Provider>
  );
}

export function useCalendarHost() {
  return useContext(CalendarHostContext);
}

