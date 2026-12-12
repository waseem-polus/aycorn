import { useContext, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useEditKeys } from "@/hooks/useEditKeys";
import { useFocusAndSelect } from "@/hooks/useFocusAndSelect";
import { useTaskMutation } from "@/queries/useTaskMutation";
import { cn } from "@/lib/utils";

/**
 * A task row's underlined title. It ellipsizes; hovering shows the full name
 * with a pencil that renames it in place (Enter or blur saves).
 */
export function TaskRowTitle() {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const { Project } = useContext(ProjectContext);
  const { update } = useTaskMutation(Project.ID);
  const [isEditing, setIsEditing] = useState(false);
  const editableRef = useRef<HTMLSpanElement>(null);

  const isEmpty = task.Name === "";
  const fullName = isEmpty ? "Untitled Task" : task.Name;

  useFocusAndSelect(editableRef, isEditing);
  const editKeysRef = useEditKeys({
    onEnter: (title) => title.blur(),
    enabled: isEditing,
  });

  if (isEditing) {
    return (
      <span
        ref={(el) => {
          editableRef.current = el;
          editKeysRef(el);
        }}
        contentEditable
        suppressContentEditableWarning
        className="min-w-0 text-sm font-medium outline-0 cursor-text"
        onClick={(e) => e.stopPropagation()}
        onBlur={(e) => {
          const text = e.currentTarget.textContent ?? "";
          setIsEditing(false);
          if (text.trim() !== task.Name) {
            const updated = { ...task, Name: text };
            setTask(updated);
            update.mutate(updated);
          }
        }}
      >
        {task.Name}
      </span>
    );
  }

  return (
    <HoverCard openDelay={300} closeDelay={100}>
      <HoverCardTrigger asChild>
        <span
          className={cn(
            "min-w-0 truncate text-sm font-medium",
            isEmpty && "text-muted-foreground italic",
          )}
        >
          {fullName}
        </span>
      </HoverCardTrigger>
      <HoverCardContent
        side="top"
        align="start"
        className="flex w-auto max-w-md items-center gap-2 py-1.5 px-2"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-sm">{fullName}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-6"
          onClick={() => setIsEditing(true)}
          aria-label="Rename task"
        >
          <Pencil className="size-3.5" />
        </Button>
      </HoverCardContent>
    </HoverCard>
  );
}
