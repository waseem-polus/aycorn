import type { ReactNode } from "react";
import { RelationshipProgressCard } from "@/features/task/task-page/task-side-panel/relationship-progress-card";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";

type Progress = RelationshipProgress | undefined;

/**
 * The Links tab's hover card body: the tab's name and shortcut, then the
 * blocker and subtask progress cards the tab summarizes. Each card opens the
 * Links tab.
 */
export function RailLinksCard({
  heading,
  blockers,
  subtasks,
  onOpen,
}: {
  /** The tab's label and shortcut hint. */
  heading: ReactNode;
  blockers: Progress;
  subtasks: Progress;
  onOpen: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-2 px-1 text-sm font-medium">
        {heading}
      </p>
      {blockers?.type && blockers.total > 0 && (
        <RelationshipProgressCard
          title="Blockers"
          doneLabel="Resolved"
          openLabel="Unresolved"
          type={blockers.type}
          progress={blockers}
          onOpen={onOpen}
        />
      )}
      {subtasks?.type && subtasks.total > 0 && (
        <RelationshipProgressCard
          title="Subtasks"
          doneLabel="Done"
          openLabel="Open"
          type={subtasks.type}
          progress={subtasks}
          onOpen={onOpen}
        />
      )}
    </div>
  );
}
