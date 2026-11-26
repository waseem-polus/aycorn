import type { Priority, RelationshipBehavior } from "@/types/types";

/**
 * One timeline entry as the server sends it. Events are written by database
 * triggers; their `Data` snapshots the labels at the time of the change, so
 * a renamed stage or deleted task still reads correctly in old entries.
 */
export type TaskActivity = {
  ID: number;
  Task: number;
  Body: string;
  TimeCreated: string;
  TimeModified: string;
} & TaskActivityEvent;

type LinkData = {
  typeId: number;
  label: string;
  behavior: RelationshipBehavior;
  icon: string;
  color: string;
  taskId: number;
  /** Null when the linked task was deleted. */
  task: string | null;
};

export type TaskActivityEvent =
  | { Kind: "comment"; Data: Record<string, never> }
  | { Kind: "created"; Data: Record<string, never> }
  | {
      Kind: "stage";
      Data: {
        fromId: number;
        from: string | null;
        toId: number;
        to: string;
        icon: string;
        color: string;
        type: string;
      };
    }
  | { Kind: "priority"; Data: { from: Priority | null; to: Priority | null } }
  | {
      Kind: "type";
      Data: {
        fromId: number;
        from: string | null;
        toId: number;
        to: string;
        icon: string;
        color: string;
      };
    }
  | { Kind: "assignee"; Data: { from: string | null; to: string | null } }
  | { Kind: "renamed"; Data: { from: string | null; to: string | null } }
  | {
      Kind: "dates";
      Data: {
        start: string | null;
        end: string | null;
        hasStart: boolean;
        hasEnd: boolean;
      };
    }
  | {
      Kind: "moved";
      Data: { from: string | null; to: string; toProjectId: number; checklist: string };
    }
  | { Kind: "linkAdded"; Data: LinkData }
  | { Kind: "linkRemoved"; Data: LinkData }
  | { Kind: "subtaskClosed"; Data: { taskId: number; task: string } };

export type TaskComment = Extract<TaskActivity, { Kind: "comment" }>;
