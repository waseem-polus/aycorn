import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useHoverPopover } from "@/features/task/relationships/hooks/useHoverPopover";
import type { LinkedTasksPeekProps } from "@/features/task/relationships/linked-tasks-peek";
import { LinkedTasksList } from "@/features/task/relationships/linked-tasks-peek/linked-tasks-list";

export function LinkedTasksPopover({
  taskId,
  title,
  icon,
  filter,
  opensTask,
  children,
}: LinkedTasksPeekProps) {
  const { open, onOpenChange, close, pin, triggerProps, contentProps } =
    useHoverPopover({ opensTask });

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild {...triggerProps}>
        {children}
      </PopoverTrigger>
      <PopoverContent
        {...contentProps}
        align="start"
        aria-label={title}
        className="w-96 p-0"
      >
        <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium border-b border-border [&_svg]:size-3.5">
          {icon}
          {title}
        </div>
        <div
          className="max-h-96 overflow-y-auto py-1"
          // Inside a task drawer, the drawer's scroll lock would block this.
          onWheel={(e) => e.stopPropagation()}
        >
          <LinkedTasksList
            taskId={taskId}
            filter={filter}
            onLeave={close}
            onMenuOpen={pin}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
