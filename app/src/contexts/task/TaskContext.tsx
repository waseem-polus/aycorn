import type { ChecklistTask } from "@/types/types";
import { createContext } from "react";
import { toApiDate } from "@/utils/date";

export type TaskContextType = {
  state: ChecklistTask;
  setState: (task: ChecklistTask) => void;
};

export const defaultTaskContextValue: TaskContextType = {
  state: {
    ID: 0,
    Name: "",
    Body: [],
    Checklist: 0,
    ChecklistName: "",
    UnresolvedBlockers: 0,
    SubtasksDone: 0,
    SubtasksTotal: 0,
    TimeCompleted: null,
    TimeCreated: toApiDate(new Date()),
    TimeModified: toApiDate(new Date()),
    TimePlannedStart: null,
    TimePlannedEnd: null,
    HasTimePlannedStart: false,
    HasTimePlannedEnd: false,
    Assignee: "",
    Priority: "Medium",
    Type: {
      ID: 0,
      Name: "",
      Description: "",
      Icon: "square-check",
      Color: "gray",
      IsDefault: false,
      Category: 0,
    },
    Stage: 0,
  },
  setState: () => {},
};

export const TaskContext = createContext<TaskContextType>(
  defaultTaskContextValue,
);
