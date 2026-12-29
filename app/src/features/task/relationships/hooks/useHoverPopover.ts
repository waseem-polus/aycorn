import { useEffect, useRef, useState } from "react";

const OPEN_DELAY = 150;
const CLOSE_DELAY = 100;

/** "hover" closes when the pointer leaves; "pinned" stays until dismissed. */
type Mode = "closed" | "hover" | "pinned";

/**
 * State for a popover that previews on hover and pins on click or Enter.
 * Unlike a hover card, its content is reachable by keyboard: pinning moves
 * focus into it. Hovering never takes focus from where the user is typing.
 *
 * With `opensTask` the trigger sits on a clickable task, so a pointer click is
 * left to the task and only the keyboard pins.
 */
export function useHoverPopover({ opensTask }: { opensTask?: boolean } = {}) {
  const [mode, setMode] = useState<Mode>("closed");
  const timer = useRef<number | undefined>(undefined);
  const contentRef = useRef<HTMLDivElement>(null);
  // Outlives `mode`, which is already "closed" when focus is handed back.
  const ownsFocus = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const schedule = (action: () => void, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(action, delay);
  };

  const close = () => {
    window.clearTimeout(timer.current);
    setMode("closed");
  };

  const pin = () => {
    window.clearTimeout(timer.current);
    ownsFocus.current = true;
    setMode("pinned");
  };

  const closeSoon = () =>
    schedule(
      () => setMode((prev) => (prev === "hover" ? "closed" : prev)),
      CLOSE_DELAY,
    );

  return {
    open: mode !== "closed",
    close,
    /** Keeps a hover preview open, e.g. while a menu inside it is in use. */
    pin,
    onOpenChange: (open: boolean) => {
      if (!open) close();
    },
    triggerProps: {
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType === "touch") return;
        schedule(() => {
          if (mode === "closed") ownsFocus.current = false;
          setMode((prev) => (prev === "closed" ? "hover" : prev));
        }, OPEN_DELAY);
      },
      onPointerLeave: closeSoon,
      onClick: (e: React.MouseEvent) => {
        // `detail` is 0 for Enter and Space.
        if (opensTask && e.detail !== 0) {
          // Take the preview down without claiming the event from the task.
          // Radix's own toggle can't reopen it: `onOpenChange` only closes.
          ownsFocus.current = false;
          close();
          return;
        }
        // Claims the click from the row (see `useOpenTaskDrawer`) and from the
        // trigger's own toggle: a click on a hover preview pins it instead of
        // closing it. Still bubbles, so the row can undo its tap-to-select.
        e.preventDefault();
        if (mode === "pinned") {
          close();
          return;
        }
        pin();
        // Already open from a hover; otherwise opening moves focus itself.
        contentRef.current?.focus();
      },
    },
    contentProps: {
      ref: contentRef,
      onPointerEnter: () => window.clearTimeout(timer.current),
      onPointerLeave: closeSoon,
      onOpenAutoFocus: (e: Event) => {
        if (!ownsFocus.current) e.preventDefault();
      },
      onCloseAutoFocus: (e: Event) => {
        if (!ownsFocus.current) e.preventDefault();
      },
    },
  };
}
