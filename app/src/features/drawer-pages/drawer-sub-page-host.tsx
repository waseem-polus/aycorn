import { useImperativeHandle, useMemo, useState } from "react";
import {
  DrawerSubPageContext,
  type DrawerSubPages,
  type DrawerSubPageSpec,
} from "@/features/drawer-pages/drawer-sub-page-context";
import { DrawerSubPageLayer } from "@/features/drawer-pages/expandable-drawer/drawer-sub-page-layer";

export type DrawerSubPageHostHandle = {
  /** Closes the open sub-page, if any; says whether there was one (for Escape). */
  closeSubPage: () => boolean;
};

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
  const [subPage, setSubPage] = useState<
    (DrawerSubPageSpec & { key: string }) | null
  >(null);

  const subPages = useMemo<DrawerSubPages>(
    () => ({
      show: (key, page) => setSubPage({ key, ...page }),
      hide: (key) =>
        setSubPage((current) => (current?.key === key ? null : current)),
    }),
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      closeSubPage: () => {
        if (!subPage) return false;
        subPage.onBack();
        return true;
      },
    }),
    [subPage],
  );

  return (
    <DrawerSubPageContext value={subPages}>
      <DrawerSubPageLayer page={subPage}>{children}</DrawerSubPageLayer>
    </DrawerSubPageContext>
  );
}
