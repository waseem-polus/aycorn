import { createContext, useContext } from "react";

export type EnclosingTaskDrawer = {
  /** Closes the drawer, committing any pending title/body edits first. */
  close: () => void;
};

/**
 * Set by `TaskEditorDrawer` around its content, so anything rendered inside a
 * task drawer can tell it is in one and close it (e.g. before another task
 * replaces it). `null` outside a drawer, such as on the full task page.
 */
export const EnclosingTaskDrawerContext =
  createContext<EnclosingTaskDrawer | null>(null);

export const useEnclosingTaskDrawer = () =>
  useContext(EnclosingTaskDrawerContext);
