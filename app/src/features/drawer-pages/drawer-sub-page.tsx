import { useEffect, useId } from "react";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * Declares a page that slides over the drawer while `open` — the mobile
 * stand-in for a popover opened from inside a drawer page. Renders nothing in
 * place: the drawer shows `children` under a header with Back (and Escape)
 * calling `onOpenChange(false)`. The page underneath stays mounted, so its
 * state and scroll position are kept.
 *
 * `children` is re-sent on every render, so the page always shows current
 * props. Must be inside an `ExpandableDrawer`.
 */
export function DrawerSubPage({
  open,
  onOpenChange,
  title,
  description,
  actions,
  children,
}: Props) {
  const host = useDrawerSubPages();
  const key = useId();

  // No deps: re-sending each render keeps the page's content current. The
  // host's context is stable, so this doesn't re-render the owner in a loop.
  useEffect(() => {
    if (!host) return;
    if (open) {
      host.show(key, {
        title,
        description,
        actions,
        body: children,
        onBack: () => onOpenChange(false),
      });
    } else {
      host.hide(key);
    }
  });

  useEffect(() => () => host?.hide(key), [host, key]);

  return null;
}
