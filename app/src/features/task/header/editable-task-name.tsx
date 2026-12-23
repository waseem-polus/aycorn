import { forwardRef, useContext, useImperativeHandle, useRef } from "react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { EditableHeader } from "@/components/EditableHeader";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";
import TaskPriorityIcon from "../properties/icons/TaskPriorityIcon";
import { TypePriorityMark } from "@/features/task/shared/type-priority-mark";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFocusAndSelect } from "@/hooks/useFocusAndSelect";

export type EditableTaskNameHandle = {
  // Persist whatever is currently in the DOM. Blur is not a reliable commit
  // point — when the drawer is dismissed straight from the focused title, blur
  // fires *after* the close handler has already reset the task context.
  commit: () => void;
  /** Focus the title with its text selected, ready to rename. */
  focus: () => void;
};

export const EditableTaskName = forwardRef<
  EditableTaskNameHandle,
  {
    onChange?: (task: Task) => void;
    className?: string;
    /** Which property's icon leads the name (hidden on a phone). */
    leadingIcon?: "priority" | "type";
    /** Keeps the type icon on a phone, where nothing else shows priority. */
    showIconOnMobile?: boolean;
  }
>(function EditableTaskName(
  {
    onChange = () => {},
    className = "",
    leadingIcon = "priority",
    showIconOnMobile = false,
  },
  forwardedRef,
) {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusAndSelect = useFocusAndSelect(headingRef);

  const saveName = (value: string) => {
    const name = value.trim();
    if (name === task.Name) return;
    setTask({ ...task, Name: name });
    onChange({ ...task, Name: name });
  };

  useImperativeHandle(forwardedRef, () => ({
    commit: () => saveName(headingRef.current?.textContent ?? ""),
    focus: focusAndSelect,
  }));

  return (
    <div className="grow flex items-start flex-row gap-1 text-wrap mb-2">
      {leadingIcon === "type" ? (
        <TypePriorityMark
          type={task.Type}
          priority={task.Priority}
          size="lg"
          className={cn("mt-1.5", !showIconOnMobile && "hidden sm:flex")}
        />
      ) : (
        <Tooltip>
          <TooltipTrigger className="hidden sm:flex">
            <TaskPriorityIcon variant={task.Priority} className="size-6 mt-2 shrink" />
          </TooltipTrigger>
          <TooltipContent>{task.Priority} Priority</TooltipContent>
        </Tooltip>
      )}
      <EditableHeader
        ref={headingRef}
        value={task.Name}
        setValue={saveName}
        placeholder="Untitled Task..."
        className={cn(
          "rounded not-focus:hover:no-underline p-1 md:text-2xl min-h-8 focus:border-b-input flex-1",
          className,
        )}
      />
    </div>
  );
});
