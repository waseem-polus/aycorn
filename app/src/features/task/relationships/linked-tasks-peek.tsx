import type { ReactElement, ReactNode } from "react";
import { useIsMobile } from "@/hooks/useMobile";
import { LinkedTasksPopover } from "@/features/task/relationships/linked-tasks-peek/linked-tasks-popover";
import { LinkedTasksSheet } from "@/features/task/relationships/linked-tasks-peek/linked-tasks-sheet";
import type { TaskRelationship } from "@/types/types";

export type LinkedTasksPeekProps = {
  taskId: number;
  title: string;
  icon: ReactNode;
  /** Which of the task's links to list. Fetched only once opened. */
  filter: (relationship: TaskRelationship) => boolean;
  /** Set inside a clickable task row or card: a click or tap on the trigger
   *  opens that task, and only hover or the keyboard shows the list. */
  opensTask?: boolean;
  /** The trigger: a single `button`. */
  children: ReactElement;
};

/**
 * Lists some of a task's linked tasks from a badge on its row or header: in a
 * popover on desktop (hover to preview, click or Enter to keep it open), in a
 * bottom drawer on a phone. With `opensTask`, a phone has no drawer: the tap
 * belongs to the task underneath.
 */
export function LinkedTasksPeek(props: LinkedTasksPeekProps) {
  const isMobile = useIsMobile();
  if (isMobile && props.opensTask) return props.children;
  return isMobile ? (
    <LinkedTasksSheet {...props} />
  ) : (
    <LinkedTasksPopover {...props} />
  );
}
