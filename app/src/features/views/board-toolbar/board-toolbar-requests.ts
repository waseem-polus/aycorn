import { createContext, useContext, useEffect, useEffectEvent } from "react";

/**
 * Things a keyboard shortcut or the command palette can ask the board toolbar
 * for. They target pieces of the filter row, which may be hidden (and so not
 * mounted) when asked; the toolbar shows the row first.
 */
export type BoardToolbarAction = "sort" | "filter" | "createSavedFilter";

/** `viewId`: the view it's for, when that may not be the shown one yet (e.g. just switched to). */
export type BoardToolbarRequest = {
  action: BoardToolbarAction;
  viewId?: number;
};

type BoardToolbarRequestValue = {
  request: BoardToolbarRequest | null;
  clearRequest: () => void;
  /** Shows the filter row if hidden and asks the piece that owns `action` to run it. */
  requestAction: (action: BoardToolbarAction, viewId?: number) => void;
};

export const BoardToolbarRequestContext =
  createContext<BoardToolbarRequestValue>({
    request: null,
    clearRequest: () => {},
    requestAction: () => {},
  });

/** Asks the board toolbar for an action from elsewhere on the board (e.g. a view's settings). */
export const useBoardToolbarRequester = () =>
  useContext(BoardToolbarRequestContext).requestAction;

/**
 * Runs `handle` once per request for `action`, in the component that owns
 * that piece (e.g. the Sort popover toggles itself open). Requests are
 * one-shot: handling one clears it, so a later remount won't replay it.
 */
export const useBoardToolbarRequest = (
  action: BoardToolbarAction,
  handle: (request: BoardToolbarRequest) => void,
) => {
  const { request, clearRequest } = useContext(BoardToolbarRequestContext);
  const onRequest = useEffectEvent(handle);

  useEffect(() => {
    if (request?.action !== action) return;
    clearRequest();
    onRequest(request);
  }, [request, action, clearRequest]);
};
