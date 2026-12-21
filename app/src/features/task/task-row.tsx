import { useRef } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { startOfDay } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { UnresolvedBlockersBadge } from "@/features/task/relationships/unresolved-blockers-badge";
import { SubtaskProgressIndicator } from "@/features/task/relationships/subtask-progress-indicator";
import { subtaskProgress } from "@/features/task/relationships/subtask-progress";
import { useOpenTaskDrawer } from "@/features/task/task-drawer/useOpenTaskDrawer";
import { AssigneeFact } from "@/features/task/task-row/assignee-fact";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
import { RowFact } from "@/features/task/task-row/row-fact";
import { ScheduledFact } from "@/features/task/task-row/scheduled-fact";
import { StageFact } from "@/features/task/task-row/stage-fact";
import { TaskRowHeadline } from "@/features/task/task-row/task-row-headline";
import { TypePriorityMark } from "@/features/task/shared/type-priority-mark";
import { selectedItemClasses, useSharedSelection } from "@/hooks/useSelection";
import { cn } from "@/lib/utils";
import type { ChecklistTask, Stage } from "@/types/types";

type Props = {
  task: ChecklistTask;
  stage: Stage | undefined;
  /** Shown before the checklist on cross-project lists; omit inside a project. */
  projectName?: string;
  /** False when the task's project has only one checklist: naming it adds
   *  nothing. The project name, if given, still shows. */
  showChecklist: boolean;
};

/**
 * The shared task list row (/upcoming and the project list view).
 *
 * Two levels. Left: select, then the type icon with its priority badge, then the
 * headline: the title (with its health signals: blockers, subtasks) over
 * where the task lives (checklist). Right: assignee, scheduled date and, last, the stage, in
 * fixed-width slots, so they line up across rows without a header. Hovering
 * or focusing the row labels each fact.
 *
 * The row sizes itself to its own width (`@container/row`), so a split view
 * or an open drawer narrows it like a small window does. Below 56rem the
 * subtask bar, assignee name and empty-field hints give way; below 42rem it
 * becomes a two-slot card (facts on the right) and drops the checkbox.
 *
 * Every part hints on hover: type and priority together, the title and
 * checklist together, then each fact on the right.
 *
 * Clicking anywhere but the checkbox opens the drawer. With the row focused,
 * Enter opens it and Space toggles selection. Needs a `ProjectContext` for the
 * task's project (the drawer opens in it).
 */
export function TaskRow({ task, stage, projectName, showChecklist }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { getItemProps, isSelected, setSelectedIds } = useSharedSelection();
  const openTask = useOpenTaskDrawer(task);
  const id = task.ID.toString();
  const itemProps = getItemProps(id);
  const subtasks = subtaskProgress(task);
  const checklistName = showChecklist ? task.ChecklistName : undefined;
  // Overdue once the planned span has fully passed: a span still running
  // (started earlier, ends today or later) is not overdue.
  const plannedUntil = task.TimePlannedEnd ?? task.TimePlannedStart;
  const overdue = !!(
    plannedUntil &&
    !task.TimeCompleted &&
    new Date(plannedUntil) < startOfDay(new Date())
  );

  const toggleSelected = () =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Only when the row itself has focus: keys typed into the title editor or
  // pressed on the checkbox / badges inside it bubble here too, and must keep
  // their own effect, so only the row's own keys are claimed.
  const onRow = (handler: () => void) => (e: KeyboardEvent) => {
    if (e.target !== rowRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    handler();
  };
  useHotkeys(
    [
      { hotkey: "Enter", callback: onRow(() => openTask()) },
      { hotkey: "Space", callback: onRow(toggleSelected) },
    ],
    { target: rowRef, preventDefault: false, stopPropagation: false },
  );

  return (
    <div
      {...itemProps}
      ref={rowRef}
      tabIndex={0}
      aria-label={task.Name || "Untitled Task"}
      className={cn(
        itemProps.className,
        "group/task-row @container/row border-b border-border last:border-b-0 cursor-pointer outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        selectedItemClasses({ ring: false }),
      )}
      onClick={(e) => {
        itemProps.onClick(e);
        openTask(e);
      }}
    >
      <div
        className={cn(
          // Two rows at every width. The glyphs and headline lay their two
          // lines on these rows (subgrid), so the type glyph meets the title
          // and the priority meets the checklist, whatever their heights.
          // Phone: date and assignee top right, the stage bottom right. No
          // checkbox.
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3",
          // Roomier on a phone; a narrow desktop pane keeps the tighter card.
          "max-md:gap-y-3 max-md:py-4",
          "[grid-template-areas:'glyphs_headline_when'_'glyphs_headline_stage']",
          // Narrow and wide: the facts span both rows, in fixed columns the
          // headline fills what's left of. Written out whole so Tailwind can
          // see the classes.
          "@2xl/row:gap-y-1 @2xl/row:py-2.5 @2xl/row:[grid-template-areas:'check_glyphs_headline_assignee_date_stage'_'check_glyphs_headline_assignee_date_stage']",
          "@2xl/row:grid-cols-[auto_auto_minmax(0,1fr)_2.5rem_9rem_7rem] @4xl/row:grid-cols-[auto_auto_minmax(0,1fr)_8rem_9rem_8rem]",
        )}
      >
        <Checkbox
          checked={isSelected(id)}
          onCheckedChange={toggleSelected}
          onClick={(e) => e.stopPropagation()}
          aria-label="Select task"
          className="hidden @2xl/row:inline-flex [grid-area:check]"
        />
        <TypePriorityMark
          type={task.Type}
          priority={task.Priority}
          size="md"
          className="[grid-area:glyphs] self-center"
        />

        <TaskRowHeadline
          name={task.Name}
          projectName={projectName}
          checklistName={checklistName}
          className="[grid-area:headline]"
          signals={
            <>
              <UnresolvedBlockersBadge
                taskId={task.ID}
                count={task.UnresolvedBlockers}
              />
              {subtasks && (
                <>
                  <SubtaskProgressIndicator
                    taskId={task.ID}
                    done={subtasks.done}
                    total={subtasks.total}
                    className="hidden @4xl/row:inline-flex"
                  />
                  <SubtaskProgressIndicator
                    taskId={task.ID}
                    done={subtasks.done}
                    total={subtasks.total}
                    variant="icon"
                    className="@4xl/row:hidden"
                  />
                </>
              )}
            </>
          }
          checklist={
            (projectName || showChecklist) && (
              <ChecklistFact
                projectName={projectName}
                checklistName={checklistName}
                className="max-w-full"
              />
            )
          }
        />

        {/* Phone: date and assignee as one group with a fixed gap, so a wide
            stage below can't push them apart. Wider: each takes its own
            column. */}
        <span className="flex items-center gap-3 justify-self-end [grid-area:when] @2xl/row:contents">
          <RowFact
            label="Scheduled"
            className="[grid-area:date] @2xl/row:justify-self-stretch"
          >
            <ScheduledFact
              start={task.TimePlannedStart}
              end={task.TimePlannedEnd}
              hasStartTime={task.HasTimePlannedStart}
              hasEndTime={task.HasTimePlannedEnd}
              overdue={overdue}
            />
          </RowFact>
          <RowFact
            label="Assignee"
            className="[grid-area:assignee] @2xl/row:justify-self-stretch"
          >
            <AssigneeFact
              assignee={task.Assignee}
              nameClassName="hidden @4xl/row:inline"
            />
          </RowFact>
        </span>
        <RowFact
          label="Stage"
          className="[grid-area:stage] justify-self-end max-w-40 @2xl/row:max-w-full"
        >
          {stage && <StageFact stage={stage} />}
        </RowFact>
      </div>
    </div>
  );
}
