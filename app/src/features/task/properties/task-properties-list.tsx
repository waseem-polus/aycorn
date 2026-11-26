import { DatePickerInput } from "@/components/DatePickerInput";
import { SelectTaskStage } from "@/features/stage/select-task-stage";
import { SelectChecklist } from "@/features/task/properties/select-checklist";
import { SelectTaskPriority } from "@/features/task/properties/select-task-priority";
import { SelectTaskType } from "@/features/task/properties/select-task-type";
import { TaskAssignee } from "@/features/task/properties/task-assignee";
import { TaskProperty } from "@/features/task/properties/task-property";
import type { Task } from "@/types/types";

/**
 * The editable property rows of the open task. The controls' ids (`assignee`,
 * `date`, ...) are what the editor commands query to focus them.
 */
export function TaskPropertiesList({
  onChange,
}: {
  onChange: (task: Task) => void;
}) {
  return (
    <>
      <TaskProperty label="Priority" htmlFor="priority">
        <SelectTaskPriority onChange={onChange} />
      </TaskProperty>
      <TaskProperty label="Type" htmlFor="type">
        <SelectTaskType onChange={onChange} />
      </TaskProperty>
      <TaskProperty label="Stage" htmlFor="stage">
        <SelectTaskStage onChange={onChange} />
      </TaskProperty>
      <TaskProperty label="Checklist" htmlFor="checklist">
        <SelectChecklist onChange={onChange} />
      </TaskProperty>
      <TaskProperty label="Assignee" htmlFor="assignee">
        <TaskAssignee onChange={onChange} />
      </TaskProperty>
      <TaskProperty label="Date" htmlFor="date">
        <DatePickerInput onChange={onChange} />
      </TaskProperty>
    </>
  );
}
