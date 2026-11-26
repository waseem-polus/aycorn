import { useContext } from "react";
import { ListTreeIcon, OctagonMinusIcon } from "lucide-react";
import { TaskContext } from "@/contexts/task/TaskContext";
import { useRelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { RelationshipProgressCard } from "@/features/task/task-page/task-side-panel/relationship-progress-card";

/** Side-by-side progress of the open task's blockers and subtasks. */
export function TaskLinkProgressCards({
  onOpenLinks,
}: {
  onOpenLinks: () => void;
}) {
  const { state: task } = useContext(TaskContext);
  const blockers = useRelationshipProgress(task.ID, "blocking");
  const subtasks = useRelationshipProgress(task.ID, "subtask");

  return (
    <div className="grid grid-cols-2 gap-3">
      <RelationshipProgressCard
        title="Blockers"
        icon={OctagonMinusIcon}
        progress={blockers}
        doneLabel="Resolved"
        openLabel="Unresolved"
        emptyLabel="No blockers"
        onOpen={onOpenLinks}
      />
      <RelationshipProgressCard
        title="Subtasks"
        icon={ListTreeIcon}
        progress={subtasks}
        doneLabel="Done"
        openLabel="Open"
        emptyLabel="No subtasks"
        onOpen={onOpenLinks}
      />
    </div>
  );
}
