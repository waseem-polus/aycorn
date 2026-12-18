import { useRef, useState } from "react";
import { Drawer as DrawerPrimitive } from "vaul";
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
/** The handle above the content: 1rem margin + 0.25rem bar. */
const HANDLE_PX = 20;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** E.g. to go back a page instead of closing. Call `preventDefault` to keep it open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * Opened from inside another drawer (e.g. the task drawer's ⋯): stacks over
   * it from the bottom, and the drawer underneath shrinks back as it opens.
   */
  nested?: boolean;
  /**
   * Rest at the content's own height (capped at the usual three-quarters)
   * instead of three-quarters of the screen: for short lists such as an
   * action sheet. Dragging up still goes full screen.
   */
  fitContent?: boolean;
  children: React.ReactNode;
};

/**
 * A mobile bottom drawer that opens at three-quarters height (or its
 * content's, with `fitContent`) and can be dragged up to full screen by its
 * handle or header. Reopening starts collapsed again.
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
  nested = false,
  fitContent = false,
  children,
}: Props) {
  // With fitContent: the content's natural height, measured on first open.
  const [fitPx, setFitPx] = useState<number | null>(null);
  const snapPoints =
    fitContent && fitPx !== null ? [`${fitPx + HANDLE_PX}px`, 1] : SNAP_POINTS;
  const collapsed = snapPoints[0];

  const [snap, setSnap] = useState<number | string | null>(collapsed);
  // Adjusted while rendering (not in an effect) so a reopened drawer never flashes expanded.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSnap(collapsed);
  }

  // The content lays out at its own height (capped) until measured, then
  // that height becomes the resting snap point. Measured as the element
  // attaches: the portal mounts it a render after `open` turns true.
  const measuring = fitContent && fitPx === null;
  const measureContent = (node: HTMLDivElement | null) => {
    if (!node || !measuring) return;
    const px = Math.ceil(node.getBoundingClientRect().height);
    setFitPx(px);
    setSnap(`${px + HANDLE_PX}px`);
  };

  const height =
    snap === 1
      ? "calc(100dvh - 1.25rem)"
      : fitContent
        ? fitPx === null
          ? "auto"
          : `${fitPx}px`
        : `calc(${(typeof snap === "number" ? snap : COLLAPSED) * 100}dvh - 1.25rem)`;

  // A page a control opened over the current one (see `DrawerSubPage`).
  const subPageHost = useRef<DrawerSubPageHostHandle>(null);

  // Same props either way; vaul's nested root also wires it to its parent.
  const Root = nested ? DrawerPrimitive.NestedRoot : Drawer;

  return (
    <Root
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={snapPoints}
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
          ref={measureContent}
          className={cn(
            "flex min-h-0 flex-col transition-[height] duration-300",
            DRAWER_TOUCH_SIZING,
          )}
          // Less the handle above (1rem margin + 0.25rem bar).
          style={{
            height,
            // Measured within the usual three-quarters, so a long list caps there.
            maxHeight: measuring ? "calc(75dvh - 1.25rem)" : undefined,
          }}
        >
          <DrawerSubPageHost ref={subPageHost}>{children}</DrawerSubPageHost>
        </div>
      </DrawerContent>
    </Root>
  );
}
