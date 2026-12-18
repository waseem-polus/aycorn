import { createContext, useContext } from "react";

/** A page stacked over the drawer's current page — a picker, for instance. */
export type DrawerSubPageSpec = {
  title: React.ReactNode;
  /** For screen readers; drawers need a description. */
  description: string;
  /** Header buttons, e.g. Done. */
  actions?: React.ReactNode;
  body: React.ReactNode;
  /** Back, Escape: closes the sub-page. */
  onBack: () => void;
  /**
   * The page has its own browser history entry, so the phone's back gesture
   * closes it already and must not be intercepted for it.
   */
  inHistory?: boolean;
};

export type DrawerSubPages = {
  /** Opens the sub-page owned by `key` over any others, or refreshes it in place. */
  show: (key: string, page: DrawerSubPageSpec) => void;
  /** Closes the sub-page owned by `key`, if it's open. */
  hide: (key: string) => void;
};

export const DrawerSubPageContext = createContext<DrawerSubPages | null>(null);

/**
 * Inside an `ExpandableDrawer`: lets a control deep in a page (a condition's
 * property picker) open its own page over the drawer. Null outside a drawer
 * — the control's cue to use its desktop popover instead.
 */
export const useDrawerSubPages = () => useContext(DrawerSubPageContext);
