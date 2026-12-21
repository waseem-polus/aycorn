import { useState } from "react";
import { Slot } from "@radix-ui/react-slot";
import { DrawerPageHeader } from "@/features/drawer-pages/drawer-page-header";
import { ExpandableDrawer } from "@/features/drawer-pages/expandable-drawer";
import type { LinkedTasksPeekProps } from "@/features/task/relationships/linked-tasks-peek";
import { LinkedTasksList } from "@/features/task/relationships/linked-tasks-peek/linked-tasks-list";

/** Widens a small badge's tap area to 44px without changing its look. */
const TOUCH_AREA =
  "relative overflow-visible! before:absolute before:top-1/2 before:left-1/2 before:h-11 before:w-full before:min-w-11 before:-translate-1/2 before:content-['']";

export function LinkedTasksSheet({
  taskId,
  title,
  filter,
  children,
}: LinkedTasksPeekProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Slot
        className={TOUCH_AREA}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          // Claims the click, so the row doesn't open its own task.
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </Slot>
      <ExpandableDrawer open={open} onOpenChange={setOpen}>
        <DrawerPageHeader
          title={title}
          description="Pick a task to open it."
        />
        <div
          data-vaul-no-drag
          className="min-h-0 flex-1 overflow-y-auto p-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <LinkedTasksList
            taskId={taskId}
            filter={filter}
            onLeave={() => setOpen(false)}
          />
        </div>
      </ExpandableDrawer>
    </>
  );
}
