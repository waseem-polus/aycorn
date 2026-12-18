import { useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import type { TaskPanelTab } from "@/features/task/task-page/hooks/useTaskSidePanel";

/** What the task page's bottom sheet shows on a phone. */
export type TaskSheetState = {
  tab: TaskPanelTab;
  /** The link (relationship id) whose task is open over the Links tab. */
  linkId?: number;
  /** How many history entries the sheet has added, so closing can undo them. */
  depth: number;
};

declare module "@tanstack/react-router" {
  interface HistoryState {
    taskSheet?: TaskSheetState;
  }
}

// True from asking the browser to go back until it has, so that closing twice
// (a drag and the dialog both reporting it) doesn't also leave the page.
let leaving = false;

/**
 * The phone's task sheet, kept in browser history instead of component state:
 * opening it, and opening a linked task in it, each add an entry. The phone's
 * own back gesture then steps back through the sheet before leaving the page,
 * and coming Back from another task finds the sheet as it was.
 */
export const useTaskSheet = () => {
  const router = useRouter();
  const navigate = useNavigate();
  const sheet = useRouterState({ select: (s) => s.location.state.taskSheet });

  const go = (taskSheet: TaskSheetState, replace: boolean) =>
    navigate({
      to: ".",
      state: (prev) => ({ ...prev, taskSheet }),
      replace,
      resetScroll: false,
    });

  const leave = (entries: number) => {
    if (leaving || entries === 0) return;
    leaving = true;
    const unsubscribe = router.history.subscribe(() => {
      leaving = false;
      unsubscribe();
    });
    router.history.go(-entries, { ignoreBlocker: true });
  };

  const depth = sheet?.depth ?? 0;

  return {
    sheet,
    /** Opens the sheet on `tab`, or switches an open one to it. */
    show: (tab: TaskPanelTab) =>
      sheet ? go({ tab, depth }, true) : go({ tab, depth: 1 }, false),
    /** Opens a linked task's page over the Links tab. */
    openLink: (linkId: number) =>
      go({ tab: "links", linkId, depth: depth + 1 }, false),
    /** One step back: a linked task to the list, the list to the task page. */
    back: () => leave(1),
    close: () => leave(depth),
  };
};
