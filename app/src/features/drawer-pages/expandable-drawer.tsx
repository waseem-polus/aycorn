import { useRef, useState } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { DRAWER_TOUCH_SIZING } from "@/features/drawer-pages/drawer-sizes";
import {
  DrawerSubPageHost,
  type DrawerSubPageHostHandle,
} from "@/features/drawer-pages/drawer-sub-page-host";

/** Where the drawer rests (fractions of the screen): its usual height, then full screen. */
const SNAP_POINTS = [0.75, 1];
const COLLAPSED = SNAP_POINTS[0];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** E.g. to go back a page instead of closing. Call `preventDefault` to keep it open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  children: React.ReactNode;
};

/**
 * A mobile bottom drawer that opens at three-quarters height and can be
 * dragged up to full screen by its handle or header. Reopening starts
 * collapsed again.
 *
 * Vaul moves a snapping drawer by translating a full-height panel, so the
 * part below the screen edge is hidden; the content is sized to the visible
 * part so its bottom (and scroll end) stays reachable. Page bodies should be
 * `data-vaul-no-drag` scroll areas so scrolling never drags the drawer.
 */
export function ExpandableDrawer({
  open,
  onOpenChange,
  onEscapeKeyDown,
  children,
}: Props) {
  const [snap, setSnap] = useState<number | string | null>(COLLAPSED);
  // Adjusted while rendering (not in an effect) so a reopened drawer never flashes expanded.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSnap(COLLAPSED);
  }

  const fraction = typeof snap === "number" ? snap : COLLAPSED;

  // A page a control opened over the current one (see `DrawerSubPage`).
  const subPageHost = useRef<DrawerSubPageHostHandle>(null);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={SNAP_POINTS}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
      // A flick down from full screen stops at the usual height before closing.
      snapToSequentialPoint
      // Dim the page at both heights, not only once full screen.
      fadeFromIndex={0}
      repositionInputs={false}
    >
      <DrawerContent
        className="h-dvh data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-none"
        // A tap on a toast (e.g. Undo after clearing conditions) isn't a tap away.
        onInteractOutside={(e) => {
          if ((e.target as Element | null)?.closest("[data-sonner-toaster]")) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          // Escape closes a sub-page first, then whatever the drawer's own pages do.
          if (subPageHost.current?.closeSubPage()) {
            e.preventDefault();
            return;
          }
          onEscapeKeyDown?.(e);
        }}
      >
        <div
          className={cn(
            "flex min-h-0 flex-col transition-[height] duration-300",
            DRAWER_TOUCH_SIZING,
          )}
          // Less the handle above (1rem margin + 0.25rem bar).
          style={{ height: `calc(${fraction * 100}dvh - 1.25rem)` }}
        >
          <DrawerSubPageHost ref={subPageHost}>{children}</DrawerSubPageHost>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
