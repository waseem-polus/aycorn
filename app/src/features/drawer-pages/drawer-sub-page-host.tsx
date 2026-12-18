import { useImperativeHandle, useMemo, useState } from "react";
import {
  DrawerSubPageContext,
  type DrawerSubPages,
  type DrawerSubPageSpec,
} from "@/features/drawer-pages/drawer-sub-page-context";
import { DrawerSubPageLayer } from "@/features/drawer-pages/expandable-drawer/drawer-sub-page-layer";

export type DrawerSubPageHostHandle = {
  /** Closes the top sub-page, if any; says whether there was one (for Escape). */
  closeSubPage: () => boolean;
  /**
   * The same for the phone's back gesture, which already closes a sub-page
   * that has its own history entry.
   */
  closeSubPageForBack: () => boolean;
};

export type OpenSubPage = DrawerSubPageSpec & { key: string };

type Props = {
  ref?: React.Ref<DrawerSubPageHostHandle>;
  children: React.ReactNode;
};

/**
 * Lets the `DrawerSubPage`s inside `children` open over them. Wrap a drawer's
 * pages in it, and on Escape call the handle's `closeSubPage` first.
 *
 * The sub-page state lives here, not in the drawer that renders the pages:
 * a `DrawerSubPage` re-sends its page every render, so if showing it
 * re-rendered its own owner, the two would loop.
 */
export function DrawerSubPageHost({ ref, children }: Props) {
  // Bottom to top: a sub-page can open another over itself.
  const [stack, setStack] = useState<OpenSubPage[]>([]);

  const subPages = useMemo<DrawerSubPages>(
    () => ({
      show: (key, page) =>
        setStack((pages) =>
          pages.some((p) => p.key === key)
            ? pages.map((p) => (p.key === key ? { key, ...page } : p))
            : [...pages, { key, ...page }],
        ),
      // The same array when there's nothing to close, so nothing re-renders:
      // every closed `DrawerSubPage` calls this on every render.
      hide: (key) =>
        setStack((pages) =>
          pages.some((p) => p.key === key)
            ? pages.filter((p) => p.key !== key)
            : pages,
        ),
    }),
    [],
  );

  useImperativeHandle(
    ref,
    () => {
      const top = stack.at(-1);
      const close = () => {
        if (!top) return false;
        top.onBack();
        return true;
      };
      return {
        closeSubPage: close,
        closeSubPageForBack: () => !top?.inHistory && close(),
      };
    },
    [stack],
  );

  return (
    <DrawerSubPageContext value={subPages}>
      <DrawerSubPageLayer pages={stack}>{children}</DrawerSubPageLayer>
    </DrawerSubPageContext>
  );
}
