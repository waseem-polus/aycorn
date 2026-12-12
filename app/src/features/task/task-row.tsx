import { useRef } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { startOfDay } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { TaskProvider } from "@/contexts/task/TaskProvider";
import TaskPriorityIcon from "@/features/task/properties/icons/TaskPriorityIcon";
import TaskTypeIcon from "@/features/task/properties/task-type-icon";
import { UnresolvedBlockersBadge } from "@/features/task/relationships/unresolved-blockers-badge";
import { SubtaskProgressIndicator } from "@/features/task/relationships/subtask-progress-indicator";
import { subtaskProgress } from "@/features/task/relationships/subtask-progress";
import { useOpenTaskDrawer } from "@/features/task/task-drawer/useOpenTaskDrawer";
import { AssigneeFact } from "@/features/task/task-row/assignee-fact";
import { ChecklistFact } from "@/features/task/task-row/checklist-fact";
import { RowFact } from "@/features/task/task-row/row-fact";
import { ScheduledFact } from "@/features/task/task-row/scheduled-fact";
import { TaskRowTitle } from "@/features/task/task-row/task-row-title";
import { WorkflowStageChip } from "@/features/workflows/shared/workflow-stage-chip";
import { selectedItemClasses, useSharedSelection } from "@/hooks/useSelection";
import { cn } from "@/lib/utils";
import type { ChecklistTask, Stage } from "@/types/types";

// Each one-line column set, written out whole so Tailwind can see the classes.
// The checklist column is wider when it also carries the project name. On
// narrow rows the title keeps at least 10rem and the checklist gives way first.
const singleLineColumns = {
  projectChecklist:
    "@2xl/row:grid-cols-[auto_auto_auto_minmax(10rem,1fr)_minmax(2rem,7rem)_2.5rem_9rem_7rem] @4xl/row:grid-cols-[auto_auto_auto_minmax(0,1fr)_14rem_8rem_9rem_8rem] @2xl/row:[grid-template-areas:'check_prio_type_title_crumb_assignee_date_stage']",
  checklist:
    "@2xl/row:grid-cols-[auto_auto_auto_minmax(10rem,1fr)_minmax(2rem,7rem)_2.5rem_9rem_7rem] @4xl/row:grid-cols-[auto_auto_auto_minmax(0,1fr)_10rem_8rem_9rem_8rem] @2xl/row:[grid-template-areas:'check_prio_type_title_crumb_assignee_date_stage']",
  none: "@2xl/row:grid-cols-[auto_auto_auto_minmax(0,1fr)_2.5rem_9rem_7rem] @4xl/row:grid-cols-[auto_auto_auto_minmax(0,1fr)_8rem_9rem_8rem] @2xl/row:[grid-template-areas:'check_prio_type_title_assignee_date_stage']",
};

const columnSet = (
  showChecklist: boolean,
  projectName: string | undefined,
): keyof typeof singleLineColumns =>
  !showChecklist ? "none" : projectName ? "projectChecklist" : "checklist";

type Props = {
  task: ChecklistTask;
  stage: Stage | undefined;
  /** Shown before the checklist on cross-project lists; omit inside a project. */
  projectName?: string;
  showChecklist: boolean;
};

/**
 * The shared task list row (/upcoming and the project list view).
 *
 * Left: select, priority, type glyph, title, then the health signals
 * (blockers, subtasks). Right: where the task lives (checklist), assignee,
 * scheduled date and, last, the stage, in fixed-width slots, so they line up
 * across rows without a header. Hovering or focusing the row labels each fact.
 *
 * The row sizes itself to its own width (`@container/row`), so a split view
 * or an open drawer narrows it like a small window does. Below 56rem the
 * project name, subtask bar, assignee name and empty-field hints give way;
 * below 42rem it stacks into three lines (where the project name returns,
 * on its own line) and drops the checkbox.
 *
 * Clicking anywhere but the checkbox opens the drawer. With the row focused,
 * Enter opens it and Space toggles selection. Needs a `ProjectContext` for the
 * task's project (the title renames through it).
 */
export function TaskRow({ task, stage, projectName, showChecklist }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { getItemProps, isSelected, setSelectedIds } = useSharedSelection();
  const openTask = useOpenTaskDrawer(task);
  const id = task.ID.toString();
  const itemProps = getItemProps(id);
  const subtasks = subtaskProgress(task);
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
  // pressed on the checkbox / badges inside it bubble here too.
  const onRow = (handler: () => void) => (e: KeyboardEvent) => {
    if (e.target === rowRef.current) handler();
  };
  useHotkeys(
    [
      { hotkey: "Enter", callback: onRow(() => openTask()) },
      { hotkey: "Space", callback: onRow(toggleSelected) },
    ],
    { target: rowRef },
  );

  return (
    <TaskProvider defaultState={task}>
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
            // Phone: three lines (title / where / facts), no checkbox.
            "grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1.5 px-3 py-3",
            showChecklist
              ? "[grid-template-areas:'type_title_title_title'_'._crumb_crumb_crumb'_'prio_stage_assignee_date']"
              : "[grid-template-areas:'type_title_title_title'_'prio_stage_assignee_date']",
            // Narrow and wide: one line, the title filling what the fixed
            // fact columns on the right leave.
            "@2xl/row:gap-y-0 @2xl/row:py-3.5",
            singleLineColumns[columnSet(showChecklist, projectName)],
          )}
        >
          <Checkbox
            checked={isSelected(id)}
            onCheckedChange={toggleSelected}
            onClick={(e) => e.stopPropagation()}
            aria-label="Select task"
            className="hidden @2xl/row:inline-flex [grid-area:check]"
          />
          <span className="flex [grid-area:prio]">
            <TaskPriorityIcon variant={task.Priority} className="shrink-0" />
          </span>
          <TaskTypeIcon type={task.Type} className="[grid-area:type]" />

          <span className="flex min-w-0 items-center gap-2 [grid-area:title]">
            <TaskRowTitle />
            <UnresolvedBlockersBadge
              taskId={task.ID}
              count={task.UnresolvedBlockers}
            />
            {subtasks && (
              <>
                <SubtaskProgressIndicator
                  done={subtasks.done}
                  total={subtasks.total}
                  className="hidden @4xl/row:inline-flex"
                />
                <SubtaskProgressIndicator
                  done={subtasks.done}
                  total={subtasks.total}
                  variant="icon"
                  className="@4xl/row:hidden"
                />
              </>
            )}
          </span>
          {showChecklist && (
            <RowFact
              label="Checklist"
              className="[grid-area:crumb] @2xl/row:pr-4"
            >
              <ChecklistFact
                projectName={projectName}
                checklistName={task.ChecklistName}
                // Phones give the path its own line; a narrow single line can't fit it.
                projectClassName="@2xl/row:hidden @4xl/row:inline-flex"
              />
            </RowFact>
          )}

          <RowFact
            label="Assignee"
            className="[grid-area:assignee] justify-self-end @2xl/row:justify-self-stretch"
          >
            <AssigneeFact
              assignee={task.Assignee}
              nameClassName="hidden @4xl/row:inline"
            />
          </RowFact>
          <RowFact
            label="Scheduled"
            className="[grid-area:date] justify-self-end @2xl/row:justify-self-stretch"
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
            label="Stage"
            className="[grid-area:stage] @2xl/row:justify-self-end"
          >
            {stage && <WorkflowStageChip stage={stage} />}
          </RowFact>
        </div>
      </div>
    </TaskProvider>
  );
}
