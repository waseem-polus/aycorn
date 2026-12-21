import { useState, useContext, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { LinkIcon, PlusIcon } from "lucide-react";
import {
  stageBadgeClass,
  stageStrokeClass,
} from "@/features/stage/stage-palette";
import { RelationshipDoneProgress } from "@/features/task/relationships/task-relationships-panel/relationship-done-progress";
import { RelationshipTaskRow } from "@/features/task/relationships/task-relationships-panel/relationship-task-row";
import { SelectRelationshipTask } from "@/features/task/relationships/select-relationship-task";
import { useCreateTaskRelationshipMutation } from "@/features/task/relationships/queries/useCreateTaskRelationshipMutation";
import type { RelationshipSection } from "@/features/task/relationships/relationships-grouping";
import type { TaskWithProject } from "@/types/types";
import { TaskContext } from "@/contexts/task/TaskContext";
import { ProjectContext } from "@/contexts/project/ProjectContext";
import { useCreateLinkedTask } from "@/features/task/relationships/hooks/useCreateLinkedTask";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";

export function RelationshipCategorySection({
  category,
}: {
  category: RelationshipSection;
}) {
  const [open, setOpen] = useState(false);
  const { state: currentTask } = useContext(TaskContext);
  const createRelationship = useCreateTaskRelationshipMutation();
  const { Project } = useContext(ProjectContext);
  const { createLinkedTask } = useCreateLinkedTask();
  const isMobile = useIsMobile();

  const excludeTaskIds = useMemo(
    () =>
      new Set([
        currentTask.ID,
        ...category.relationships.map((rel) => rel.Other.ID),
      ]),
    [category.relationships, currentTask.ID],
  );

  const doneCount = category.relationships.filter(
    (rel) => rel.Other.Stage.Type === "done",
  ).length;

  const handleAdd = (task: TaskWithProject) => {
    const fromTaskId = category.direction === "from" ? currentTask.ID : task.ID;
    const toTaskId = category.direction === "from" ? task.ID : currentTask.ID;
    createRelationship.mutate({
      fromTaskId,
      toTaskId,
      typeId: category.type.ID,
    });
  };

  const handleCreate = (name: string) =>
    createLinkedTask({
      projectId: Project.ID,
      name,
      typeId: category.type.ID,
      direction: category.direction,
      taskIds: [currentTask.ID],
    });

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 py-2">
        <span className="flex items-center gap-2 min-w-0 shrink-0">
          <Badge
            variant="outline"
            className={cn(
              stageBadgeClass(category.type.Color),
              isMobile && "h-7 px-2.5 text-sm [&>svg]:size-4",
            )}
          >
            <DynamicIcon
              name={category.type.Icon as IconName}
              className={stageStrokeClass(category.type.Color)}
              fallback={() => <LinkIcon />}
            />
            {category.label}
          </Badge>
        </span>
        <span className="flex items-center gap-2 shrink-0">
          {/* Matches the task drawer header's subtask progress. */}
          <span
            aria-label={`${doneCount} of ${category.relationships.length} done`}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
          >
            <RelationshipDoneProgress
              relationships={category.relationships}
              className="w-14"
            />
            {doneCount}/{category.relationships.length}
          </span>
          <SelectRelationshipTask
            open={open}
            onOpenChange={setOpen}
            excludeTaskIds={excludeTaskIds}
            onSelect={handleAdd}
            onCreate={handleCreate}
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:cursor-pointer"
                onClick={() => setOpen(true)}
              >
                <PlusIcon />
              </Button>
            }
          />
        </span>
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        {category.relationships.map((rel) => (
          <RelationshipTaskRow key={rel.ID} relationship={rel} />
        ))}
      </div>
    </div>
  );
}
